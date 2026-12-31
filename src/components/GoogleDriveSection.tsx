import { type User } from 'firebase/auth';
import {
  Activity,
  ChevronRight,
  Download,
  ExternalLink,
  File as FileIcon,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  HardDrive,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  createDriveFolder,
  deleteDriveFilePermanently,
  downloadDriveFile,
  type DriveAbout,
  type DriveActivityEntry,
  DriveAuthError,
  type DriveFile,
  type DriveFilter,
  fetchDriveAbout,
  fetchDriveActivity,
  FOLDER_MIME,
  formatBytes,
  formatDriveDate,
  listDriveFiles,
  renameDriveFile,
  trashDriveFile,
  uploadDriveFile,
} from '../lib/driveApi';
import {
  clearCachedToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/firebaseAuth';

interface FolderCrumb {
  id: string;
  name: string;
}

type ConfirmAction =
  | { kind: 'trash'; file: DriveFile }
  | { kind: 'delete'; file: DriveFile };

const FILTER_OPTIONS: { id: DriveFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'folders', label: 'Folders' },
  { id: 'docs', label: 'Docs & PDFs' },
  { id: 'images', label: 'Images' },
  { id: 'starred', label: 'Starred' },
];

function DriveFileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType === FOLDER_MIME) {
    return <Folder className="w-4 h-4 text-[#00E5FF] shrink-0" />;
  }
  if (mimeType.startsWith('image/')) {
    return <FileImage className="w-4 h-4 text-[#9B5CFF] shrink-0" />;
  }
  if (
    mimeType === 'application/vnd.google-apps.spreadsheet' ||
    mimeType.includes('spreadsheet') ||
    mimeType === 'text/csv'
  ) {
    return <FileSpreadsheet className="w-4 h-4 text-[#34D399] shrink-0" />;
  }
  if (
    mimeType === 'application/pdf' ||
    mimeType === 'application/vnd.google-apps.document' ||
    mimeType.startsWith('text/')
  ) {
    return <FileText className="w-4 h-4 text-[#268BFF] shrink-0" />;
  }
  return <FileIcon className="w-4 h-4 text-[#9BA7B5] shrink-0" />;
}

function GoogleSignInButton({
  onClick,
  disabled,
  label = 'Sign in with Google',
}: {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="gsi-material-button"
    >
      <div className="gsi-material-button-state" />
      <div className="gsi-material-button-content-wrapper">
        <div className="gsi-material-button-icon">
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            style={{ display: 'block' }}
            aria-hidden="true"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
            <path fill="none" d="M0 0h48v48H0z" />
          </svg>
        </div>
        <span className="gsi-material-button-contents">{label}</span>
      </div>
    </button>
  );
}

export function GoogleDriveSection() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'files' | 'activity'>('files');
  const [breadcrumbs, setBreadcrumbs] = useState<FolderCrumb[]>([
    { id: 'root', name: 'My Drive' },
  ]);
  const [filter, setFilter] = useState<DriveFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  const [files, setFiles] = useState<DriveFile[]>([]);
  const [about, setAbout] = useState<DriveAbout | null>(null);
  const [activities, setActivities] = useState<DriveActivityEntry[]>([]);
  const [selectedFile, setSelectedFile] = useState<DriveFile | null>(null);

  const [loadingFiles, setLoadingFiles] = useState(false);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Explicit modal states for create folder, rename, and delete/trash confirmation
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameTarget, setRenameTarget] = useState<DriveFile | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [mutating, setMutating] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentFolder = breadcrumbs[breadcrumbs.length - 1];

  const handleAuthExpired = useCallback(() => {
    clearCachedToken();
    setToken(null);
    setNeedsAuth(true);
    setAuthNotice('Your Google Drive session expired. Please sign in again to continue.');
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        setAvatarFailed(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const showNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const loadFiles = useCallback(
    async (activeToken: string) => {
      setLoadingFiles(true);
      setErrorMsg(null);
      try {
        const list = await listDriveFiles(activeToken, {
          folderId: currentFolder.id,
          search: activeQuery,
          filter,
        });
        setFiles(list);
        setSelectedFile((prev) =>
          prev ? list.find((f) => f.id === prev.id) ?? null : null
        );
      } catch (err) {
        if (err instanceof DriveAuthError) {
          handleAuthExpired();
        } else {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load Google Drive files.'
          );
        }
      } finally {
        setLoadingFiles(false);
      }
    },
    [activeQuery, currentFolder.id, filter, handleAuthExpired]
  );

  const loadAbout = useCallback(
    async (activeToken: string) => {
      try {
        const data = await fetchDriveAbout(activeToken);
        setAbout(data);
      } catch (err) {
        if (err instanceof DriveAuthError) {
          handleAuthExpired();
        }
      }
    },
    [handleAuthExpired]
  );

  const loadActivity = useCallback(
    async (activeToken: string) => {
      setLoadingActivity(true);
      setErrorMsg(null);
      try {
        const data = await fetchDriveActivity(activeToken);
        setActivities(data);
      } catch (err) {
        if (err instanceof DriveAuthError) {
          handleAuthExpired();
        } else {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load recent Drive activity.'
          );
        }
      } finally {
        setLoadingActivity(false);
      }
    },
    [handleAuthExpired]
  );

  useEffect(() => {
    if (!token || needsAuth) return;
    loadAbout(token);
  }, [token, needsAuth, loadAbout]);

  useEffect(() => {
    if (!token || needsAuth) return;
    if (viewMode === 'files') {
      loadFiles(token);
    } else {
      loadActivity(token);
    }
  }, [token, needsAuth, viewMode, loadFiles, loadActivity]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setErrorMsg(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        setAvatarFailed(false);
      }
    } catch {
      setAuthNotice(
        'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setFiles([]);
    setActivities([]);
    setAbout(null);
    setSelectedFile(null);
    setBreadcrumbs([{ id: 'root', name: 'My Drive' }]);
    setSearchInput('');
    setActiveQuery('');
    setNeedsAuth(true);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setViewMode('files');
    setActiveQuery(searchInput);
  };

  const handleOpenFolder = (file: DriveFile) => {
    setActiveQuery('');
    setSearchInput('');
    setFilter('all');
    setSelectedFile(null);
    setBreadcrumbs((prev) => [...prev, { id: file.id, name: file.name }]);
  };

  const handleJumpCrumb = (index: number) => {
    setActiveQuery('');
    setSearchInput('');
    setSelectedFile(null);
    setBreadcrumbs((prev) => prev.slice(0, index + 1));
  };

  const handleUploadChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked || !token) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      await uploadDriveFile(token, picked, currentFolder.id);
      showNotice(`Uploaded "${picked.name}" to ${currentFolder.name}.`);
      await loadFiles(token);
      await loadAbout(token);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        handleAuthExpired();
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'File upload failed.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCreateFolderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !newFolderName.trim()) return;
    setMutating(true);
    setErrorMsg(null);
    try {
      await createDriveFolder(token, newFolderName.trim(), currentFolder.id);
      showNotice(`Created folder "${newFolderName.trim()}".`);
      setNewFolderOpen(false);
      setNewFolderName('');
      await loadFiles(token);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        handleAuthExpired();
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Folder creation failed.');
      }
    } finally {
      setMutating(false);
    }
  };

  const handleRenameSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !renameTarget || !renameValue.trim()) return;
    setMutating(true);
    setErrorMsg(null);
    try {
      await renameDriveFile(token, renameTarget.id, renameValue.trim());
      showNotice(`Renamed "${renameTarget.name}" to "${renameValue.trim()}".`);
      setRenameTarget(null);
      setRenameValue('');
      await loadFiles(token);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        handleAuthExpired();
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Rename failed.');
      }
    } finally {
      setMutating(false);
    }
  };

  const handleConfirmDestructive = async () => {
    if (!token || !confirmAction) return;
    setMutating(true);
    setErrorMsg(null);
    try {
      if (confirmAction.kind === 'trash') {
        await trashDriveFile(token, confirmAction.file.id);
        showNotice(`Moved "${confirmAction.file.name}" to Trash.`);
      } else {
        await deleteDriveFilePermanently(token, confirmAction.file.id);
        showNotice(`Permanently deleted "${confirmAction.file.name}".`);
      }
      if (selectedFile?.id === confirmAction.file.id) {
        setSelectedFile(null);
      }
      setConfirmAction(null);
      await loadFiles(token);
      await loadAbout(token);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        handleAuthExpired();
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Operation failed.');
      }
    } finally {
      setMutating(false);
    }
  };

  const handleDownload = async (file: DriveFile) => {
    if (!token) return;
    setDownloadingId(file.id);
    setErrorMsg(null);
    try {
      await downloadDriveFile(token, file);
      showNotice(`Downloaded "${file.name}".`);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        handleAuthExpired();
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Download failed.');
      }
    } finally {
      setDownloadingId(null);
    }
  };

  const quotaLimit = Number(about?.storageQuota?.limit ?? 0);
  const quotaUsage = Number(about?.storageQuota?.usage ?? 0);
  const quotaPct =
    quotaLimit > 0 ? Math.min(Math.round((quotaUsage / quotaLimit) * 100), 100) : 0;

  return (
    <section
      id="drive"
      aria-labelledby="drive-heading"
      className="flex flex-col gap-8 pt-12 border-t border-[#1B2938] scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs text-[#00E5FF]">
            08. Cloud Workspace
          </span>
          <h2
            id="drive-heading"
            className="font-display text-3xl sm:text-[42px] font-bold leading-[1.1] tracking-tight text-[#F5F7FA] text-balance"
          >
            Google Drive Vault.
          </h2>
        </div>
        <p className="text-sm sm:text-[15px] text-[#9BA7B5] max-w-md lg:text-right">
          Browse, search, upload, download, and organize real Google Drive files
          securely with your permission.
        </p>
      </div>

      {/* Loading auth check state */}
      {isCheckingAuth ? (
        <div className="rounded-2xl border border-[#1B2938] bg-[#080D14] p-10 flex items-center justify-center gap-3 font-mono text-xs text-[#9BA7B5]">
          <RefreshCw className="w-4 h-4 text-[#00E5FF] animate-spin" />
          <span>Checking Google session…</span>
        </div>
      ) : needsAuth ? (
        /* Signed-out landing card — zero fake/seeded data */
        <div className="rounded-2xl border border-[#1B2938] bg-[#080D14] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#9B5CFF]">
              <HardDrive className="w-4 h-4 text-[#00E5FF]" />
              <span>Google Drive &amp; Activity Integration</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F7FA] tracking-tight">
              Connect Google Drive to access your workspace files.
            </h3>
            <p className="text-sm sm:text-base text-[#9BA7B5] leading-relaxed max-w-xl">
              Signing in unlocks live folder browsing, file search, uploads,
              downloads, recent activity tracking, and safe rename or delete
              controls directly inside this interface. Access stays strictly in
              memory for this session and clears when you sign out.
            </p>
            {authNotice && (
              <p
                role="alert"
                className="font-mono text-xs text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/30 rounded-lg px-4 py-2.5 max-w-xl"
              >
                {authNotice}
              </p>
            )}
            <div className="pt-2">
              <GoogleSignInButton
                onClick={handleLogin}
                disabled={isLoggingIn}
                label={isLoggingIn ? 'Connecting…' : 'Sign in with Google'}
              />
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { title: 'Browse & Search', desc: 'Navigate real folders and filter by file type.' },
              { title: 'Upload & Export', desc: 'Upload files or download Docs, Sheets & PDFs.' },
              { title: 'Recent Activity', desc: 'Review live edits, renames, and creations.' },
              { title: 'Safe Controls', desc: 'Explicit confirmation before renaming or deleting.' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[#1B2938] bg-[#05070B] p-4 flex flex-col gap-1"
              >
                <span className="font-display text-sm font-semibold text-[#F5F7FA]">
                  {item.title}
                </span>
                <span className="text-xs text-[#9BA7B5] leading-relaxed">
                  {item.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Authenticated live Google Drive workspace */
        <div className="rounded-2xl border border-[#1B2938] bg-[#080D14] overflow-hidden flex flex-col">
          {/* Account & Storage Top Bar */}
          <div className="px-5 sm:px-6 py-4 border-b border-[#1B2938] bg-[#05070B]/70 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {user?.photoURL && !avatarFailed ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'Google user'}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-9 h-9 rounded-full object-cover border border-[#1B2938] shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full border border-[#00E5FF]/50 bg-[#0B1018] flex items-center justify-center font-mono text-xs font-semibold text-[#00E5FF] shrink-0">
                  {(user?.displayName ?? user?.email ?? 'G').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-[#F5F7FA] truncate">
                  {user?.displayName ?? 'Google Account'}
                </span>
                <span className="font-mono text-[11px] text-[#9BA7B5] truncate">
                  {user?.email ?? ''}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {quotaLimit > 0 && (
                <div className="flex flex-col gap-1 min-w-[150px]">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#9BA7B5]">
                    <span>Storage</span>
                    <span className="tabular-nums">
                      {formatBytes(about?.storageQuota?.usage)} /{' '}
                      {formatBytes(about?.storageQuota?.limit)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#1B2938] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00E5FF] via-[#268BFF] to-[#9B5CFF]"
                      style={{ width: `${quotaPct}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                className="gradient-glow-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] font-mono text-xs whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="px-5 sm:px-6 py-4 border-b border-[#1B2938] flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* View switcher + filters */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('files')}
                  className={`gradient-glow-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] font-mono text-xs whitespace-nowrap ${
                    viewMode === 'files' ? 'gradient-glow-btn-active text-[#00E5FF]' : ''
                  }`}
                >
                  <HardDrive className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>Files</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('activity')}
                  className={`gradient-glow-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] font-mono text-xs whitespace-nowrap ${
                    viewMode === 'activity'
                      ? 'gradient-glow-btn-active text-[#00E5FF]'
                      : ''
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>Activity</span>
                </button>
              </div>

              {/* Upload / New Folder / Refresh */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleUploadChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="gradient-glow-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-medium whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>{uploading ? 'Uploading…' : 'Upload File'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewFolderName('');
                    setNewFolderOpen(true);
                  }}
                  className="gradient-glow-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-medium whitespace-nowrap"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>New Folder</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!token) return;
                    if (viewMode === 'files') loadFiles(token);
                    else loadActivity(token);
                  }}
                  aria-label="Refresh Drive data"
                  className="gradient-glow-btn inline-flex items-center justify-center w-9 h-9 rounded-[10px]"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-[#00E5FF] ${
                      loadingFiles || loadingActivity ? 'animate-spin' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {viewMode === 'files' && (
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFilter(opt.id)}
                      className={`gradient-glow-btn px-3 py-1.5 rounded-[10px] font-mono text-[11px] whitespace-nowrap ${
                        filter === opt.id
                          ? 'gradient-glow-btn-active text-[#00E5FF]'
                          : ''
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center gap-2 w-full lg:w-auto"
                >
                  <div className="relative flex-1 lg:w-72">
                    <Search className="w-3.5 h-3.5 text-[#9BA7B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search Drive by file name…"
                      aria-label="Search Google Drive files"
                      className="w-full pl-9 pr-8 py-2 rounded-[10px] border border-[#1B2938] bg-[#05070B] text-xs text-[#F5F7FA] placeholder:text-[#9BA7B5]/60 focus:outline-none focus:border-[#00E5FF]"
                    />
                    {(searchInput || activeQuery) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchInput('');
                          setActiveQuery('');
                        }}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9BA7B5] hover:text-[#F5F7FA]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="gradient-glow-btn px-3.5 py-2 rounded-[10px] font-mono text-xs whitespace-nowrap"
                  >
                    Search
                  </button>
                </form>
              </div>
            )}

            {/* Breadcrumbs */}
            {viewMode === 'files' && !activeQuery && filter !== 'starred' && (
              <nav
                aria-label="Folder breadcrumbs"
                className="flex flex-wrap items-center gap-1 font-mono text-xs text-[#9BA7B5]"
              >
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <div key={`${crumb.id}-${idx}`} className="inline-flex items-center gap-1">
                      {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#9BA7B5]/60" />}
                      <button
                        type="button"
                        onClick={() => handleJumpCrumb(idx)}
                        className={`px-1.5 py-0.5 rounded hover:text-[#00E5FF] transition-colors ${
                          isLast ? 'text-[#00E5FF] font-medium' : 'text-[#9BA7B5]'
                        }`}
                      >
                        {crumb.name}
                      </button>
                    </div>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Inline notices & errors */}
          {statusNotice && (
            <div className="mx-5 sm:mx-6 mt-4 rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-2.5 font-mono text-xs text-[#34D399]">
              {statusNotice}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mx-5 sm:mx-6 mt-4 rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-[#F5F7FA]"
            >
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => {
                  if (!token) return;
                  if (viewMode === 'files') loadFiles(token);
                  else loadActivity(token);
                }}
                className="gradient-glow-btn px-3 py-1 rounded-[10px] text-xs"
              >
                Retry
              </button>
            </div>
          )}

          {/* Main Workspace Body */}
          {viewMode === 'files' ? (
            <div className="p-5 sm:p-6 flex flex-col gap-4">
              {loadingFiles ? (
                <div className="flex flex-col gap-2.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-12 rounded-xl border border-[#1B2938] bg-[#05070B] animate-pulse"
                    />
                  ))}
                </div>
              ) : files.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#1B2938] bg-[#05070B] py-14 px-6 flex flex-col items-center justify-center text-center gap-2">
                  <Folder className="w-7 h-7 text-[#9BA7B5]" />
                  <p className="font-display text-lg font-semibold text-[#F5F7FA]">
                    No files found
                  </p>
                  <p className="text-xs text-[#9BA7B5] max-w-sm">
                    {activeQuery
                      ? `No Drive items matched "${activeQuery}". Try a different search term.`
                      : 'This folder is empty. Upload a file or create a new folder to get started.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                      <tr className="border-b border-[#1B2938] font-mono text-[11px] text-[#9BA7B5]">
                        <th className="py-2.5 pr-4 font-normal">Name</th>
                        <th className="py-2.5 px-4 font-normal">Modified</th>
                        <th className="py-2.5 px-4 font-normal">Size</th>
                        <th className="py-2.5 pl-4 font-normal text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1B2938]/70">
                      {files.map((file) => {
                        const isFolder = file.mimeType === FOLDER_MIME;
                        const isSelected = selectedFile?.id === file.id;
                        return (
                          <tr
                            key={file.id}
                            onClick={() => setSelectedFile(file)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-[#00E5FF]/6' : 'hover:bg-[#0B1018]/80'
                            }`}
                          >
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <DriveFileIcon mimeType={file.mimeType} />
                                {isFolder ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenFolder(file);
                                    }}
                                    className="text-sm font-medium text-[#F5F7FA] hover:text-[#00E5FF] transition-colors truncate text-left"
                                  >
                                    {file.name}
                                  </button>
                                ) : (
                                  <span className="text-sm text-[#F5F7FA] truncate">
                                    {file.name}
                                  </span>
                                )}
                                {file.starred && (
                                  <Star className="w-3.5 h-3.5 text-[#00E5FF] fill-[#00E5FF] shrink-0" />
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-[#9BA7B5] whitespace-nowrap">
                              {formatDriveDate(file.modifiedTime)}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-[#9BA7B5] whitespace-nowrap tabular-nums">
                              {isFolder ? 'Folder' : formatBytes(file.size)}
                            </td>
                            <td className="py-3 pl-4">
                              <div
                                className="flex items-center justify-end gap-1.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {file.webViewLink && (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Open ${file.name} in Google Drive`}
                                    className="gradient-glow-btn inline-flex items-center justify-center w-8 h-8 rounded-lg"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 text-[#00E5FF]" />
                                  </a>
                                )}
                                {!isFolder && (
                                  <button
                                    type="button"
                                    onClick={() => handleDownload(file)}
                                    disabled={downloadingId === file.id}
                                    aria-label={`Download ${file.name}`}
                                    className="gradient-glow-btn inline-flex items-center justify-center w-8 h-8 rounded-lg"
                                  >
                                    <Download className="w-3.5 h-3.5 text-[#00E5FF]" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenameTarget(file);
                                    setRenameValue(file.name);
                                  }}
                                  aria-label={`Rename ${file.name}`}
                                  className="gradient-glow-btn inline-flex items-center justify-center w-8 h-8 rounded-lg"
                                >
                                  <Pencil className="w-3.5 h-3.5 text-[#00E5FF]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmAction({ kind: 'trash', file })
                                  }
                                  aria-label={`Move ${file.name} to Trash`}
                                  className="gradient-glow-btn inline-flex items-center justify-center w-8 h-8 rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-[#F87171]" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Selected File Inspector */}
              {selectedFile && (
                <div className="mt-2 rounded-xl border border-[#1B2938] bg-[#05070B] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <DriveFileIcon mimeType={selectedFile.mimeType} />
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-display text-sm font-semibold text-[#F5F7FA] truncate">
                        {selectedFile.name}
                      </span>
                      <span className="font-mono text-[11px] text-[#9BA7B5]">
                        {selectedFile.mimeType === FOLDER_MIME
                          ? 'Google Drive Folder'
                          : formatBytes(selectedFile.size)}{' '}
                        · Updated {formatDriveDate(selectedFile.modifiedTime)}
                        {selectedFile.owners?.[0]?.displayName
                          ? ` · Owner: ${selectedFile.owners[0].displayName}`
                          : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({ kind: 'delete', file: selectedFile })
                      }
                      className="gradient-glow-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] font-mono text-[11px] text-[#F87171] whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-[#F87171]" />
                      <span>Delete Forever</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Recent Activity View */
            <div className="p-5 sm:p-6 flex flex-col gap-3">
              {loadingActivity ? (
                <div className="flex flex-col gap-2.5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-12 rounded-xl border border-[#1B2938] bg-[#05070B] animate-pulse"
                    />
                  ))}
                </div>
              ) : activities.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#1B2938] bg-[#05070B] py-12 px-6 text-center flex flex-col items-center gap-2">
                  <Activity className="w-6 h-6 text-[#9BA7B5]" />
                  <p className="font-display text-base font-semibold text-[#F5F7FA]">
                    No recent activity
                  </p>
                  <p className="text-xs text-[#9BA7B5]">
                    File creations, edits, and renames will appear here as they occur.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-[#1B2938] rounded-xl border border-[#1B2938] bg-[#05070B] overflow-hidden">
                  {activities.map((entry) => (
                    <div
                      key={entry.id}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[#00E5FF] shrink-0">
                          {entry.actionLabel}
                        </span>
                        <span className="text-[#F5F7FA] truncate">
                          {entry.targetName}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#9BA7B5] whitespace-nowrap">
                        {formatDriveDate(entry.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* New Folder Modal */}
      {newFolderOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-folder-title"
          onClick={() => !mutating && setNewFolderOpen(false)}
        >
          <form
            onSubmit={handleCreateFolderSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#1B2938] bg-[#080D14] p-6 flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs text-[#00E5FF]">Google Drive</span>
              <h3
                id="new-folder-title"
                className="font-display text-xl font-semibold text-[#F5F7FA]"
              >
                Create new folder
              </h3>
              <p className="text-xs text-[#9BA7B5]">
                Destination: {currentFolder.name}
              </p>
            </div>
            <input
              type="text"
              autoFocus
              required
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="e.g. AI Research Papers"
              className="px-3.5 py-2.5 rounded-[10px] border border-[#1B2938] bg-[#05070B] text-sm text-[#F5F7FA] placeholder:text-[#9BA7B5]/60 focus:outline-none focus:border-[#00E5FF]"
            />
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={mutating}
                onClick={() => setNewFolderOpen(false)}
                className="gradient-glow-btn px-4 py-2 rounded-[10px] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={mutating || !newFolderName.trim()}
                className="gradient-glow-btn gradient-glow-btn-active px-4 py-2 rounded-[10px] text-xs font-semibold text-[#00E5FF]"
              >
                {mutating ? 'Creating…' : 'Create Folder'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Explicit Confirmation Modal: Rename */}
      {renameTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rename-title"
          onClick={() => !mutating && setRenameTarget(null)}
        >
          <form
            onSubmit={handleRenameSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#1B2938] bg-[#080D14] p-6 flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs text-[#9B5CFF]">
                Confirm Rename
              </span>
              <h3
                id="rename-title"
                className="font-display text-xl font-semibold text-[#F5F7FA]"
              >
                Rename &ldquo;{renameTarget.name}&rdquo;?
              </h3>
              <p className="text-xs text-[#9BA7B5]">
                This will update the item name directly in your Google Drive.
              </p>
            </div>
            <input
              type="text"
              autoFocus
              required
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="px-3.5 py-2.5 rounded-[10px] border border-[#1B2938] bg-[#05070B] text-sm text-[#F5F7FA] focus:outline-none focus:border-[#00E5FF]"
            />
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={mutating}
                onClick={() => setRenameTarget(null)}
                className="gradient-glow-btn px-4 py-2 rounded-[10px] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={mutating || !renameValue.trim()}
                className="gradient-glow-btn gradient-glow-btn-active px-4 py-2 rounded-[10px] text-xs font-semibold text-[#00E5FF]"
              >
                {mutating ? 'Saving…' : 'Confirm Rename'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Explicit Confirmation Modal: Trash / Permanent Delete */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
          onClick={() => !mutating && setConfirmAction(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#1B2938] bg-[#080D14] p-6 flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-[#F87171]">
                {confirmAction.kind === 'trash'
                  ? 'Confirm Move to Trash'
                  : 'Confirm Permanent Deletion'}
              </span>
              <h3
                id="confirm-action-title"
                className="font-display text-xl font-semibold text-[#F5F7FA]"
              >
                {confirmAction.kind === 'trash'
                  ? `Move "${confirmAction.file.name}" to Trash?`
                  : `Permanently delete "${confirmAction.file.name}"?`}
              </h3>
              <p className="text-xs sm:text-sm text-[#9BA7B5] leading-relaxed">
                {confirmAction.kind === 'trash'
                  ? 'The item will be moved to your Google Drive Trash. You can restore it later from Google Drive.'
                  : 'This permanently deletes the file from your Google Drive and cannot be undone.'}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={mutating}
                onClick={() => setConfirmAction(null)}
                className="gradient-glow-btn px-4 py-2 rounded-[10px] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={mutating}
                onClick={handleConfirmDestructive}
                className="gradient-glow-btn gradient-glow-btn-active px-4 py-2 rounded-[10px] text-xs font-semibold text-[#F87171]"
              >
                {mutating
                  ? 'Processing…'
                  : confirmAction.kind === 'trash'
                    ? 'Move to Trash'
                    : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
