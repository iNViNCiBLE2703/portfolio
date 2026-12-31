export class DriveAuthError extends Error {
  constructor(message = 'Your Google Drive session expired. Please sign in again.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  starred?: boolean;
  webViewLink?: string;
  iconLink?: string;
  parents?: string[];
  owners?: { displayName?: string; emailAddress?: string }[];
  trashed?: boolean;
}

export interface DriveAbout {
  storageQuota?: {
    limit?: string;
    usage?: string;
    usageInDrive?: string;
  };
  user?: {
    displayName?: string;
    emailAddress?: string;
    photoLink?: string;
  };
}

export interface DriveActivityEntry {
  id: string;
  timestamp: string;
  actionLabel: string;
  targetName: string;
}

export type DriveFilter = 'all' | 'folders' | 'docs' | 'images' | 'starred';

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';
const DRIVE_ACTIVITY_API = 'https://driveactivity.googleapis.com/v2/activity:query';

export const FOLDER_MIME = 'application/vnd.google-apps.folder';

async function driveFetch(url: string, token: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 401) {
    throw new DriveAuthError();
  }

  if (!res.ok) {
    let detail = `Google Drive request failed (${res.status}).`;
    try {
      const json = await res.json();
      if (json?.error?.message) {
        detail = json.error.message;
      }
    } catch {
      // Keep default error message
    }
    throw new Error(detail);
  }

  return res;
}

function escapeDriveQuery(raw: string) {
  return raw.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function listDriveFiles(
  token: string,
  options: {
    folderId?: string;
    search?: string;
    filter?: DriveFilter;
    pageSize?: number;
  } = {}
): Promise<DriveFile[]> {
  const { folderId = 'root', search = '', filter = 'all', pageSize = 40 } = options;
  const clauses: string[] = ['trashed = false'];

  const trimmed = search.trim();
  if (trimmed) {
    clauses.push(`name contains '${escapeDriveQuery(trimmed)}'`);
  } else if (filter !== 'starred') {
    clauses.push(`'${escapeDriveQuery(folderId)}' in parents`);
  }

  if (filter === 'folders') {
    clauses.push(`mimeType = '${FOLDER_MIME}'`);
  } else if (filter === 'images') {
    clauses.push(`mimeType contains 'image/'`);
  } else if (filter === 'starred') {
    clauses.push('starred = true');
  } else if (filter === 'docs') {
    clauses.push(
      `(mimeType = 'application/pdf' or mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'application/vnd.google-apps.presentation' or mimeType contains 'text/')`
    );
  }

  const params = new URLSearchParams({
    q: clauses.join(' and '),
    pageSize: String(pageSize),
    orderBy: 'folder,modifiedTime desc',
    fields:
      'files(id,name,mimeType,modifiedTime,size,starred,webViewLink,iconLink,parents,owners(displayName,emailAddress),trashed)',
  });

  const res = await driveFetch(`${DRIVE_API}/files?${params.toString()}`, token);
  const data = (await res.json()) as { files?: DriveFile[] };
  return data.files ?? [];
}

export async function fetchDriveAbout(token: string): Promise<DriveAbout> {
  const res = await driveFetch(
    `${DRIVE_API}/about?fields=storageQuota(limit,usage,usageInDrive),user(displayName,emailAddress,photoLink)`,
    token
  );
  return (await res.json()) as DriveAbout;
}

export async function createDriveFolder(
  token: string,
  name: string,
  parentId = 'root'
): Promise<DriveFile> {
  const res = await driveFetch(
    `${DRIVE_API}/files?fields=id,name,mimeType,modifiedTime,webViewLink`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        mimeType: FOLDER_MIME,
        parents: [parentId],
      }),
    }
  );
  return (await res.json()) as DriveFile;
}

export async function uploadDriveFile(
  token: string,
  file: File,
  parentId = 'root'
): Promise<DriveFile> {
  const metadata = {
    name: file.name,
    parents: [parentId],
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', file);

  const res = await driveFetch(
    `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size,webViewLink`,
    token,
    {
      method: 'POST',
      body: form,
    }
  );
  return (await res.json()) as DriveFile;
}

export async function renameDriveFile(
  token: string,
  fileId: string,
  newName: string
): Promise<DriveFile> {
  const res = await driveFetch(
    `${DRIVE_API}/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType,modifiedTime,size,webViewLink`,
    token,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() }),
    }
  );
  return (await res.json()) as DriveFile;
}

export async function toggleStarDriveFile(
  token: string,
  fileId: string,
  starred: boolean
): Promise<DriveFile> {
  const res = await driveFetch(
    `${DRIVE_API}/files/${encodeURIComponent(fileId)}?fields=id,starred`,
    token,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ starred }),
    }
  );
  return (await res.json()) as DriveFile;
}

export async function trashDriveFile(token: string, fileId: string): Promise<void> {
  await driveFetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}`, token, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trashed: true }),
  });
}

export async function deleteDriveFilePermanently(
  token: string,
  fileId: string
): Promise<void> {
  await driveFetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}`, token, {
    method: 'DELETE',
  });
}

const GOOGLE_EXPORT_MAP: Record<string, { mime: string; ext: string }> = {
  'application/vnd.google-apps.document': { mime: 'application/pdf', ext: '.pdf' },
  'application/vnd.google-apps.spreadsheet': { mime: 'text/csv', ext: '.csv' },
  'application/vnd.google-apps.presentation': { mime: 'application/pdf', ext: '.pdf' },
};

export async function downloadDriveFile(
  token: string,
  file: DriveFile
): Promise<void> {
  const exportTarget = GOOGLE_EXPORT_MAP[file.mimeType];
  const url = exportTarget
    ? `${DRIVE_API}/files/${encodeURIComponent(file.id)}/export?mimeType=${encodeURIComponent(exportTarget.mime)}`
    : `${DRIVE_API}/files/${encodeURIComponent(file.id)}?alt=media`;

  const res = await driveFetch(url, token);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download =
    exportTarget && !file.name.endsWith(exportTarget.ext)
      ? `${file.name}${exportTarget.ext}`
      : file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

export async function fetchDriveActivity(
  token: string
): Promise<DriveActivityEntry[]> {
  const res = await driveFetch(DRIVE_ACTIVITY_API, token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pageSize: 12 }),
  });
  const data = (await res.json()) as {
    activities?: {
      timestamp?: string;
      timeRange?: { endTime?: string };
      primaryActionDetail?: Record<string, unknown>;
      targets?: { driveItem?: { title?: string; name?: string } }[];
    }[];
  };

  const labelMap: Record<string, string> = {
    create: 'Created',
    edit: 'Edited',
    move: 'Moved',
    rename: 'Renamed',
    delete: 'Deleted',
    restore: 'Restored',
    permissionChange: 'Sharing updated',
    comment: 'Commented on',
  };

  return (data.activities ?? []).map((act, idx) => {
    const rawKey = Object.keys(act.primaryActionDetail ?? {})[0] ?? 'edit';
    const targetName =
      act.targets?.[0]?.driveItem?.title ??
      act.targets?.[0]?.driveItem?.name ??
      'Drive item';
    return {
      id: `${act.timestamp ?? act.timeRange?.endTime ?? idx}-${idx}`,
      timestamp: act.timestamp ?? act.timeRange?.endTime ?? '',
      actionLabel: labelMap[rawKey] ?? 'Updated',
      targetName,
    };
  });
}

export function formatBytes(bytes?: string): string {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = num;
  let u = 0;
  while (val >= 1024 && u < units.length - 1) {
    val /= 1024;
    u += 1;
  }
  return `${val < 10 && u > 0 ? val.toFixed(1) : Math.round(val)} ${units[u]}`;
}

export function formatDriveDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
