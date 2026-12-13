export type Risk = "high" | "medium" | "low";
export type Perm = { key: string; status: "granted" | "denied" };
export type PermDef = {
  key: string;
  label: string;
  group: "Device" | "Data" | "Access";
  risk: Risk;
  icon: string;
  android?: string;
};

export const CATALOG: PermDef[] = [
  { key: "camera", label: "Camera", group: "Device", risk: "high", icon: "camera", android: "android.permission.CAMERA" },
  { key: "microphone", label: "Microphone", group: "Device", risk: "high", icon: "mic", android: "android.permission.RECORD_AUDIO" },
  { key: "location", label: "Location", group: "Device", risk: "high", icon: "pin", android: "android.permission.ACCESS_FINE_LOCATION" },
  { key: "biometrics", label: "Biometrics", group: "Device", risk: "medium", icon: "finger", android: "android.permission.USE_BIOMETRIC" },
  { key: "notifications", label: "Notifications", group: "Device", risk: "low", icon: "bell", android: "android.permission.POST_NOTIFICATIONS" },
  { key: "internet", label: "Internet", group: "Device", risk: "low", icon: "globe", android: "android.permission.INTERNET" },
  { key: "contacts", label: "Contacts", group: "Data", risk: "high", icon: "users", android: "android.permission.READ_CONTACTS" },
  { key: "sms", label: "SMS", group: "Data", risk: "high", icon: "message", android: "android.permission.READ_SMS" },
  { key: "phone", label: "Phone calls", group: "Data", risk: "medium", icon: "phone", android: "android.permission.READ_PHONE_STATE" },
  { key: "storage", label: "Files & storage", group: "Data", risk: "medium", icon: "drive", android: "android.permission.READ_EXTERNAL_STORAGE" },
  { key: "read_users", label: "Read user records", group: "Access", risk: "medium", icon: "db" },
  { key: "write_users", label: "Edit user records", group: "Access", risk: "high", icon: "edit" },
  { key: "payments", label: "Payments", group: "Access", risk: "high", icon: "card" },
  { key: "documents", label: "Client documents", group: "Access", risk: "high", icon: "file" },
  { key: "admin", label: "Admin access", group: "Access", risk: "high", icon: "shield" },
];

export const byKey: Record<string, PermDef> = Object.fromEntries(CATALOG.map((c) => [c.key, c]));

export const RISK: Record<Risk, { label: string; cls: string }> = {
  high: { label: "High risk", cls: "bg-bad/10 text-bad" },
  medium: { label: "Medium", cls: "bg-gold/20 text-[#8a5a00]" },
  low: { label: "Low", cls: "bg-ok/10 text-ok" },
};

const ALIASES: Record<string, string> = {
  "android.permission.ACCESS_COARSE_LOCATION": "location",
  "android.permission.WRITE_EXTERNAL_STORAGE": "storage",
  "android.permission.READ_MEDIA_IMAGES": "storage",
  "android.permission.READ_MEDIA_VIDEO": "storage",
  "android.permission.SEND_SMS": "sms",
  "android.permission.RECEIVE_SMS": "sms",
  "android.permission.CALL_PHONE": "phone",
  "android.permission.USE_FINGERPRINT": "biometrics",
  "android.permission.ACCESS_NETWORK_STATE": "internet",
  "android.permission.WRITE_CONTACTS": "contacts",
};

// Reads an AndroidManifest.xml (text form) or a JSON file that lists permission keys.
export function parseManifest(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/android\.permission\.[A-Z_]+/g)) {
    const key = ALIASES[m[0]] ?? CATALOG.find((c) => c.android === m[0])?.key;
    if (key) out.add(key);
  }
  for (const c of CATALOG) if (text.includes(`"${c.key}"`)) out.add(c.key);
  return Array.from(out);
}

export function summarize(perms: Perm[]) {
  let granted = 0, denied = 0, high = 0;
  for (const p of perms) {
    const d = byKey[p.key];
    if (!d) continue;
    if (p.status === "granted") {
      granted++;
      if (d.risk === "high") high++;
    } else denied++;
  }
  return { total: granted + denied, granted, denied, high };
}

export function riskCounts(perms: Perm[]) {
  const r = { high: 0, medium: 0, low: 0 };
  for (const p of perms) {
    const d = byKey[p.key];
    if (d && p.status === "granted") r[d.risk]++;
  }
  return r;
}
