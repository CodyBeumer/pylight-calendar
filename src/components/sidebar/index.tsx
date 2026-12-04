type SidebarProps = {
  isSettingsActive: boolean;
  onSettingsClick: () => void;
};

function Sidebar({ isSettingsActive, onSettingsClick }: SidebarProps) {
  return (
    <aside className="hidden min-h-screen w-fit shrink-0 border-r border-slate-200 bg-white px-4 py-4 md:block">
      <nav aria-label="Main navigation">
        <button
          type="button"
          aria-current={isSettingsActive ? "page" : undefined}
          onClick={onSettingsClick}
          className={`flex w-full flex-col items-center justify-center gap-1 rounded-md px-3 py-3 text-center text-sm font-medium transition-colors ${
            isSettingsActive
              ? "bg-cyan-50 text-cyan-800"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <span aria-hidden="true" className="text-4xl leading-none">
            ⚙
          </span>
          <span>Settings</span>
        </button>
      </nav>
    </aside>
  );
}

export default Sidebar;
