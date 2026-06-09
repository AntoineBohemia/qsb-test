import * as LucideIcons from 'lucide-react';

const NAME_MAP = {
  'layout-dashboard': 'LayoutDashboard',
  'folder-kanban': 'FolderKanban',
  'file-text': 'FileText',
  'trending-up': 'TrendingUp',
  'trending-down': 'TrendingDown',
  'shield': 'Shield',
  'users': 'Users',
  'user': 'User',
  'user-cog': 'UserCog',
  'search': 'Search',
  'bell': 'Bell',
  'settings': 'Settings',
  'info': 'Info',
  'clock': 'Clock',
  'calendar': 'Calendar',
  'chevron-right': 'ChevronRight',
  'chevron-down': 'ChevronDown',
  'chevron-left': 'ChevronLeft',
  'plus': 'Plus',
  'pencil': 'Pencil',
  'check': 'Check',
  'building': 'Building',
  'log-out': 'LogOut',
  'receipt': 'Receipt',
  'bar-chart': 'BarChart3',
  'wallet': 'Wallet',
  'package': 'Package',
  'printer': 'Printer',
  'arrow-up-right': 'ArrowUpRight',
  'arrow-down-right': 'ArrowDownRight',
  'more-horizontal': 'MoreHorizontal',
  'alert-triangle': 'AlertTriangle',
  'x': 'X',
  'trash-2': 'Trash2',
  'mail': 'Mail',
  'phone': 'Phone',
  'map-pin': 'MapPin',
  'eye': 'Eye',
  'eye-off': 'EyeOff',
};

function toPascalCase(str) {
  return str.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}

export default function Icon({ name, size = 24, color = 'currentColor', className, style, ...props }) {
  const pascalName = NAME_MAP[name] || toPascalCase(name);
  const LucideIcon = LucideIcons[pascalName];
  if (!LucideIcon) {
    return <span className={className} style={{ display: 'inline-flex', width: size, height: size, ...style }} {...props} />;
  }
  return <LucideIcon size={size} color={color} className={className} style={style} strokeWidth={2} {...props} />;
}
