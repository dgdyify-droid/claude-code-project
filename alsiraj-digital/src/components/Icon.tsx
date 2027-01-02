import {
  AirVent, Backpack, Droplets, Ellipsis, Headphones, HeartPulse, Mail, ScanLine, ArrowLeft, ArrowRight, Award, BadgeCheck, Banknote, Bell, BellRing, Book, BookOpen, BookOpenCheck, Bookmark, BookmarkCheck, Box, Briefcase, Building2, Cable, CakeSlice, Calculator, CalendarDays, Camera, Check, ChevronDown, ChevronLeft, ClipboardCheck, ClipboardList, Clock, Coffee, Cookie, Croissant, CupSoda, DoorOpen, Eye, EyeOff, FileCheck2, FileText, FlaskConical, Gift, GlassWater, GraduationCap, Handshake, Heart, Hourglass, House, IdCard, Image, ImagePlus, Info, KeyRound, Landmark, Layers, LayoutGrid, LibraryBig, Lightbulb, LockKeyhole, LogOut, MapPin, Megaphone, Menu, MessagesSquare, Milk, Minus, Moon, MoonStar, Navigation, NotebookPen, Nut, Package, PackageCheck, PackageSearch, Paperclip, Pause, PenLine, Pin, Play, Plus, Popcorn, Presentation, Printer, QrCode, ReceiptText, RefreshCw, RotateCcw, Salad, Sandwich, Scale, School, ScrollText, Search, Send, Settings, ShieldCheck, ShoppingBasket, Siren, Smartphone, SmilePlus, Soup, Star, Sun, Table2, Tag, Ticket, TicketCheck, Trash2, TriangleAlert, Usb, UserPlus, UserRound, UsersRound, UtensilsCrossed, Vault, Volleyball, Wallet, WalletCards, Wrench, X, ZoomIn,
  type LucideProps,
} from 'lucide-react'

/** Lucide has no tooth, so this one is drawn on the same 24 px grid. */
const Tooth = ({ size, ...p }: LucideProps) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 5.4C10.4 4 8.6 3.4 7 3.9 4.5 4.6 3.6 7 4 9.5c.3 2 1.2 3.1 1.5 5.3.3 2.4.4 6.2 2.2 6.2 2 0 1.4-5.6 4.3-5.6s2.3 5.6 4.3 5.6c1.8 0 1.9-3.8 2.2-6.2.3-2.2 1.2-3.3 1.5-5.3.4-2.5-.5-4.9-3-5.6-1.6-.5-3.4.1-5 1.5Z" /></svg>

const set = {
  Tooth,
  AirVent, Backpack, Droplets, Ellipsis, Headphones, HeartPulse, Mail, ScanLine, ArrowLeft, ArrowRight, Award, BadgeCheck, Banknote, Bell, BellRing, Book, BookOpen, BookOpenCheck, Bookmark, BookmarkCheck, Box, Briefcase, Building2, Cable, CakeSlice, Calculator, CalendarDays, Camera, Check, ChevronDown, ChevronLeft, ClipboardCheck, ClipboardList, Clock, Coffee, Cookie, Croissant, CupSoda, DoorOpen, Eye, EyeOff, FileCheck2, FileText, FlaskConical, Gift, GlassWater, GraduationCap, Handshake, Heart, Hourglass, House, IdCard, Image, ImagePlus, Info, KeyRound, Landmark, Layers, LayoutGrid, LibraryBig, Lightbulb, LockKeyhole, LogOut, MapPin, Megaphone, Menu, MessagesSquare, Milk, Minus, Moon, MoonStar, Navigation, NotebookPen, Nut, Package, PackageCheck, PackageSearch, Paperclip, Pause, PenLine, Pin, Play, Plus, Popcorn, Presentation, Printer, QrCode, ReceiptText, RefreshCw, RotateCcw, Salad, Sandwich, Scale, School, ScrollText, Search, Send, Settings, ShieldCheck, ShoppingBasket, Siren, Smartphone, SmilePlus, Soup, Star, Sun, Table2, Tag, Ticket, TicketCheck, Trash2, TriangleAlert, Usb, UserPlus, UserRound, UsersRound, UtensilsCrossed, Vault, Volleyball, Wallet, WalletCards, Wrench, X, ZoomIn,
}
export type IconName = keyof typeof set
export function Icon({ name, size = 20, ...p }: { name: IconName | string; size?: number } & Omit<LucideProps, 'name'>) {
  const C = set[name as IconName] ?? Box
  return <C size={size} strokeWidth={1.8} aria-hidden="true" {...p} />
}
