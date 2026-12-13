import {
  Camera, Mic, MapPin, Fingerprint, Bell, Globe, Users, MessageSquare, Phone,
  HardDrive, Database, PenLine, CreditCard, FileText, ShieldCheck, type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  camera: Camera, mic: Mic, pin: MapPin, finger: Fingerprint, bell: Bell, globe: Globe,
  users: Users, message: MessageSquare, phone: Phone, drive: HardDrive, db: Database,
  edit: PenLine, card: CreditCard, file: FileText, shield: ShieldCheck,
};

export default function PermIcon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const Icon = MAP[name] ?? ShieldCheck;
  return <Icon size={size} className={className} />;
}
