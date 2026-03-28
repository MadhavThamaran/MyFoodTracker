
type Tab = 'today' | 'history' | 'trends' | 'myfoods' | 'settings';

interface NavbarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: '🏠' },
  { id: 'history', label: 'History', icon: '📅' },
  { id: 'trends', label: 'Trends', icon: '📊' },
  { id: 'myfoods', label: 'My Foods', icon: '⭐' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

export default function Navbar({ activeTab, onTabChange }: NavbarProps) {
  return (
    <aside className="fixed top-0 left-0 h-full w-52 bg-gray-900 border-r border-gray-700 flex flex-col z-50">
      <div className="px-5 py-6 border-b border-gray-700">
        <span className="text-xl font-bold text-white tracking-tight">🥗 NutriLog</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
              activeTab === tab.id
                ? 'bg-brand-600 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <span className="text-base leading-none">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-gray-700 text-xs text-gray-500">
        Data from{' '}
        <a
          href="https://world.openfoodfacts.org"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-300"
        >
          Open Food Facts
        </a>
      </div>
    </aside>
  );
}
