import JSZip from "jszip";

// Adds Master Controller permission reporting to an Android project (source code .zip).
// Runs fully in the browser: the source code and the API key never leave the device.

export type InjectConfig = { baseUrl: string; appId: string; apiKey: string };
export type InjectResult = { blob: Blob; fileName: string; changes: string[] };

const KOTLIN = `package __PKG__

import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

// Added by Master Controller. Reports this app's real permission state.
object MasterController {
    private const val BASE_URL = "__BASE__"
    private const val APP_ID = "__APP__"
    private const val API_KEY = "__KEY__"

    // Master Controller key -> Android permission.
    private val MAP = mapOf(
        "camera" to "android.permission.CAMERA",
        "microphone" to "android.permission.RECORD_AUDIO",
        "location" to "android.permission.ACCESS_FINE_LOCATION",
        "biometrics" to "android.permission.USE_BIOMETRIC",
        "internet" to "android.permission.INTERNET",
        "contacts" to "android.permission.READ_CONTACTS",
        "sms" to "android.permission.READ_SMS",
        "phone" to "android.permission.READ_PHONE_STATE",
        "storage" to "android.permission.READ_EXTERNAL_STORAGE"
    )

    private fun has(ctx: Context, perm: String): Boolean =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.M ||
            ctx.checkSelfPermission(perm) == PackageManager.PERMISSION_GRANTED

    private fun notificationsOn(ctx: Context): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N) return true
        val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        return nm.areNotificationsEnabled()
    }

    private fun item(key: String, ok: Boolean): JSONObject =
        JSONObject().put("key", key).put("status", if (ok) "granted" else "denied")

    private fun collect(ctx: Context): JSONArray {
        val list = JSONArray()
        for ((key, perm) in MAP) list.put(item(key, has(ctx, perm)))
        list.put(item("notifications", notificationsOn(ctx)))
        return list
    }

    // Call on app start and after the user answers a permission dialog.
    fun report(ctx: Context) {
        val app = ctx.applicationContext
        Thread {
            try {
                val body = JSONObject().put("permissions", collect(app)).toString()
                val conn = URL(BASE_URL + "/api/report").openConnection() as HttpURLConnection
                conn.requestMethod = "POST"
                conn.connectTimeout = 8000
                conn.readTimeout = 8000
                conn.doOutput = true
                conn.setRequestProperty("x-app-id", APP_ID)
                conn.setRequestProperty("x-api-key", API_KEY)
                conn.setRequestProperty("content-type", "application/json")
                conn.outputStream.use { it.write(body.toByteArray()) }
                conn.responseCode
                conn.disconnect()
            } catch (_: Exception) {
                // Reporting must never crash the app.
            }
        }.start()
    }
}
`;

const JAVA = `package __PKG__;

import android.app.NotificationManager;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

// Added by Master Controller. Reports this app's real permission state.
public final class MasterController {
    private static final String BASE_URL = "__BASE__";
    private static final String APP_ID = "__APP__";
    private static final String API_KEY = "__KEY__";

    // Master Controller key -> Android permission.
    private static final String[][] MAP = {
        {"camera", "android.permission.CAMERA"},
        {"microphone", "android.permission.RECORD_AUDIO"},
        {"location", "android.permission.ACCESS_FINE_LOCATION"},
        {"biometrics", "android.permission.USE_BIOMETRIC"},
        {"internet", "android.permission.INTERNET"},
        {"contacts", "android.permission.READ_CONTACTS"},
        {"sms", "android.permission.READ_SMS"},
        {"phone", "android.permission.READ_PHONE_STATE"},
        {"storage", "android.permission.READ_EXTERNAL_STORAGE"}
    };

    private MasterController() {}

    private static boolean has(Context ctx, String perm) {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.M
            || ctx.checkSelfPermission(perm) == PackageManager.PERMISSION_GRANTED;
    }

    private static boolean notificationsOn(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N) return true;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm.areNotificationsEnabled();
    }

    private static JSONObject item(String key, boolean ok) throws Exception {
        return new JSONObject().put("key", key).put("status", ok ? "granted" : "denied");
    }

    private static JSONArray collect(Context ctx) throws Exception {
        JSONArray list = new JSONArray();
        for (String[] row : MAP) list.put(item(row[0], has(ctx, row[1])));
        list.put(item("notifications", notificationsOn(ctx)));
        return list;
    }

    // Call on app start and after the user answers a permission dialog.
    public static void report(final Context context) {
        final Context app = context.getApplicationContext();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    String body = new JSONObject().put("permissions", collect(app)).toString();
                    HttpURLConnection conn = (HttpURLConnection) new URL(BASE_URL + "/api/report").openConnection();
                    conn.setRequestMethod("POST");
                    conn.setConnectTimeout(8000);
                    conn.setReadTimeout(8000);
                    conn.setDoOutput(true);
                    conn.setRequestProperty("x-app-id", APP_ID);
                    conn.setRequestProperty("x-api-key", API_KEY);
                    conn.setRequestProperty("content-type", "application/json");
                    OutputStream out = conn.getOutputStream();
                    out.write(body.getBytes("UTF-8"));
                    out.close();
                    conn.getResponseCode();
                    conn.disconnect();
                } catch (Exception ignored) {
                    // Reporting must never crash the app.
                }
            }
        }).start();
    }
}
`;

const NO_PROJECT =
  "No Android project found. Upload the project's source code as a .zip (it must contain src/main/AndroidManifest.xml). An .apk file cannot be used here.";

const isJunk = (p: string) => /(^|\/)(\.gradle|\.idea|build)\//.test(p) && !/(^|\/)src\//.test(p);

function fill(tpl: string, pkg: string, cfg: InjectConfig) {
  return tpl
    .split("__PKG__").join(pkg)
    .split("__BASE__").join(cfg.baseUrl.replace(/\/+$/, ""))
    .split("__APP__").join(cfg.appId)
    .split("__KEY__").join(cfg.apiKey);
}

export async function injectAndroid(
  file: File,
  cfg: InjectConfig,
  onStep: (msg: string) => void = () => {}
): Promise<InjectResult> {
  if (/\.apk$/i.test(file.name)) throw new Error(NO_PROJECT);

  onStep("Reading the zip...");
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error("That file is not a valid .zip.");
  }
  const text = (p: string) => zip.file(p)!.async("string");
  const paths = Object.keys(zip.files).filter((p) => !zip.files[p].dir);

  // 1. Find the app module and its launcher activity.
  onStep("Finding the launcher activity...");
  const manifests = paths.filter((p) => /(^|\/)src\/main\/AndroidManifest\.xml$/.test(p) && !isJunk(p));
  if (!manifests.length) throw new Error(NO_PROJECT);

  let found: { manifestPath: string; xml: string; rawName: string } | null = null;
  for (const mp of manifests) {
    const xml = await text(mp);
    for (const block of xml.match(/<activity(?=[\s>])[\s\S]*?<\/activity>/g) ?? []) {
      if (block.includes("android.intent.action.MAIN") && block.includes("android.intent.category.LAUNCHER")) {
        const m = block.match(/android:name\s*=\s*"([^"]+)"/);
        if (m) {
          found = { manifestPath: mp, xml, rawName: m[1] };
          break;
        }
      }
    }
    if (found) break;
  }
  if (!found) throw new Error("Could not find a launcher activity (MAIN + LAUNCHER) in any AndroidManifest.xml.");

  const root = found.manifestPath.slice(0, found.manifestPath.length - "src/main/AndroidManifest.xml".length);

  // 2. Work out the launcher class name.
  let pkg = found.xml.match(/<manifest[^>]*\spackage\s*=\s*"([^"]+)"/)?.[1] ?? "";
  if (!pkg) {
    for (const g of [`${root}build.gradle.kts`, `${root}build.gradle`]) {
      if (!zip.file(g)) continue;
      const gt = await text(g);
      pkg = gt.match(/namespace\s*=?\s*["']([^"']+)["']/)?.[1] ?? gt.match(/applicationId\s*=?\s*["']([^"']+)["']/)?.[1] ?? "";
      if (pkg) break;
    }
  }
  let fqcn = found.rawName;
  if (fqcn.startsWith(".")) fqcn = pkg + fqcn;
  else if (!fqcn.includes(".")) fqcn = pkg ? `${pkg}.${fqcn}` : fqcn;
  if (!fqcn.includes(".")) throw new Error("Could not work out the package name of the launcher activity.");

  // 3. Find its source file.
  const rel = fqcn.replace(/\./g, "/");
  let srcPath = "";
  for (const ext of ["kt", "java"]) {
    for (const dir of ["src/main/kotlin/", "src/main/java/"]) {
      if (zip.file(`${root}${dir}${rel}.${ext}`)) srcPath = `${root}${dir}${rel}.${ext}`;
      if (srcPath) break;
    }
    if (srcPath) break;
  }
  if (!srcPath) srcPath = paths.find((p) => p.startsWith(root) && (p.endsWith(`/${rel}.kt`) || p.endsWith(`/${rel}.java`))) ?? "";
  if (!srcPath) throw new Error(`Could not find the source file of ${fqcn}.`);

  const isKt = srcPath.endsWith(".kt");
  const helperPkg = fqcn.slice(0, fqcn.lastIndexOf("."));
  const helperPath = `${srcPath.slice(0, srcPath.lastIndexOf("/"))}/MasterController.${isKt ? "kt" : "java"}`;
  const changes: string[] = [];

  // 4. Add the helper class.
  onStep("Adding the reporting code...");
  zip.file(helperPath, fill(isKt ? KOTLIN : JAVA, helperPkg, cfg));
  changes.push(`Added ${helperPath}`);

  // 5. Call it from the launcher activity.
  let src = await text(srcPath);
  if (src.includes("MasterController.report(")) {
    changes.push(`${srcPath} already calls MasterController.report (left as it was)`);
  } else {
    const call = isKt ? "MasterController.report(this)" : "MasterController.report(this);";
    const re = /^([ \t]*)super\.onCreate\([^)]*\)[ \t]*;?/m;
    if (re.test(src)) {
      src = src.replace(re, (all, indent: string) => `${all}\n${indent}${call}`);
    } else if (/(fun|void)\s+onCreate\s*\(/.test(src)) {
      throw new Error(`Found onCreate in ${srcPath} but no super.onCreate(...) line to attach to.`);
    } else {
      const end = src.lastIndexOf("}");
      if (end < 0) throw new Error(`Could not edit ${srcPath}.`);
      const method = isKt
        ? "\n    override fun onCreate(savedInstanceState: android.os.Bundle?) {\n        super.onCreate(savedInstanceState)\n        MasterController.report(this)\n    }\n"
        : "\n    @Override\n    protected void onCreate(android.os.Bundle savedInstanceState) {\n        super.onCreate(savedInstanceState);\n        MasterController.report(this);\n    }\n";
      src = src.slice(0, end) + method + src.slice(end);
    }
    zip.file(srcPath, src);
    changes.push(`Edited ${srcPath}: calls MasterController.report(this) on start`);
  }

  // 6. Make sure the app may use the internet.
  onStep("Updating AndroidManifest.xml...");
  if (!/android\.permission\.INTERNET/.test(found.xml)) {
    const xml = found.xml.replace(/([ \t]*)<application\b/, (_all, indent: string) =>
      `${indent}<uses-permission android:name="android.permission.INTERNET" />\n${indent}<application`
    );
    if (xml === found.xml) throw new Error("Could not find <application> in AndroidManifest.xml.");
    zip.file(found.manifestPath, xml);
    changes.push(`Edited ${found.manifestPath}: added the INTERNET permission`);
  }

  // 7. Drop build output to keep the zip small, add a change log, and pack.
  onStep("Packing the new zip...");
  for (const p of Object.keys(zip.files)) if (isJunk(p)) zip.remove(p);
  zip.file(
    "MASTER-CONTROLLER-CHANGES.txt",
    ["Changes made by Master Controller:", ...changes.map((c) => `- ${c}`), "- Removed build/, .gradle/ and .idea/ folders (they are rebuilt automatically)", ""].join("\n")
  );
  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
  return { blob, fileName: `${file.name.replace(/\.zip$/i, "")}-connected.zip`, changes };
}
