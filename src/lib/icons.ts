import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Command,
  Copy,
  FileText,
  Github,
  Hash,
  Linkedin,
  LoaderCircle,
  Mail,
  MapPin,
  Menu,
  Mic,
  MicOff,
  Printer,
  RotateCcw,
  Search,
  Star,
  X,
  type LucideIcon,
} from "lucide-react";

/**
 * Icon registry. Non-UI code (commands, content) refers to icons by name, and
 * only the `Icon` atom resolves names to components. This keeps lucide an
 * implementation detail that can be swapped in one place.
 */
export const ICONS = {
  "arrow-down": ArrowDown,
  "arrow-left": ArrowLeft,
  "arrow-up-right": ArrowUpRight,
  book: BookOpen,
  check: Check,
  "chevron-down": ChevronDown,
  command: Command,
  copy: Copy,
  file: FileText,
  github: Github,
  hash: Hash,
  linkedin: Linkedin,
  loader: LoaderCircle,
  mail: Mail,
  "map-pin": MapPin,
  menu: Menu,
  mic: Mic,
  "mic-off": MicOff,
  printer: Printer,
  reset: RotateCcw,
  search: Search,
  star: Star,
  x: X,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
