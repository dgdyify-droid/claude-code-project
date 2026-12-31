import {
  AirVent, ArrowLeft, ArrowRight, Award, Banknote, BadgeCheck, Bell, BellRing, Book, BookOpenCheck, Box, Briefcase, Building2, Cable, CakeSlice, Calculator, CalendarDays, Camera, Check, ChevronDown, ChevronLeft, ClipboardCheck, ClipboardList, Clock, Coffee, Cookie, Croissant, CupSoda, DoorOpen, Eye, EyeOff, FileCheck2, FileText, Flame, FlaskConical, Gift, GlassWater, GraduationCap, Handshake, House, IdCard, Image, Info, KeyRound, Landmark, Layers, LibraryBig, LockKeyhole, LogOut, Megaphone, Menu, Milk, Minus, Moon, MoonStar, NotebookPen, Nut, Package, PackageCheck, PenLine, Plus, Popcorn, Presentation, Printer, QrCode, ReceiptText, RefreshCw, RotateCcw, Salad, Sandwich, School, ScrollText, Search, Send, ShieldCheck, ShoppingBasket, Siren, Soup, Sparkles, Star, Sun, Table2, Ticket, TicketCheck, TriangleAlert, Usb, UserPlus, UserRound, UsersRound, UtensilsCrossed, Vault, Wallet, WalletCards, Wrench, X,
  type LucideProps,
} from 'lucide-react'

const set = {
  AirVent, ArrowLeft, ArrowRight, Award, Banknote, BadgeCheck, Bell, BellRing, Book, BookOpenCheck, Box, Briefcase, Building2, Cable, CakeSlice, Calculator, CalendarDays, Camera, Check, ChevronDown, ChevronLeft, ClipboardCheck, ClipboardList, Clock, Coffee, Cookie, Croissant, CupSoda, DoorOpen, Eye, EyeOff, FileCheck2, FileText, Flame, FlaskConical, Gift, GlassWater, GraduationCap, Handshake, House, IdCard, Image, Info, KeyRound, Landmark, Layers, LibraryBig, LockKeyhole, LogOut, Megaphone, Menu, Milk, Minus, Moon, MoonStar, NotebookPen, Nut, Package, PackageCheck, PenLine, Plus, Popcorn, Presentation, Printer, QrCode, ReceiptText, RefreshCw, RotateCcw, Salad, Sandwich, School, ScrollText, Search, Send, ShieldCheck, ShoppingBasket, Siren, Soup, Sparkles, Star, Sun, Table2, Ticket, TicketCheck, TriangleAlert, Usb, UserPlus, UserRound, UsersRound, UtensilsCrossed, Vault, Wallet, WalletCards, Wrench, X,
}
export type IconName = keyof typeof set
export function Icon({ name, size = 20, ...p }: { name: IconName | string; size?: number } & Omit<LucideProps, 'name'>) {
  const C = set[name as IconName] ?? Box
  return <C size={size} strokeWidth={1.8} aria-hidden="true" {...p} />
}
