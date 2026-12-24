use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

use tauri::{Emitter, Manager};

const WINDOWS_RESERVED_NAMES: &[&str] = &[
    "CON", "PRN", "AUX", "NUL", "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8",
    "COM9", "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9",
];

#[derive(serde::Serialize)]
struct Note {
    path: String,
    title: String,
    content: String,
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct NoteMeta {
    path: String,
    title: String,
    preview: String,
    modified_ms: u64,
}

fn notes_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let base = if cfg!(target_os = "linux") {
        app.path().home_dir().map_err(|e| e.to_string())?
    } else {
        app.path().document_dir().map_err(|e| e.to_string())?
    };
    let dir = base.join("Notes");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

fn resolve_dir(app: &tauri::AppHandle, dir: Option<String>) -> Result<PathBuf, String> {
    match dir.filter(|d| !d.trim().is_empty()) {
        Some(custom) => {
            let path = PathBuf::from(custom);
            if !path.is_absolute() {
                return Err("pasta inválida".to_string());
            }
            fs::create_dir_all(&path).map_err(|e| e.to_string())?;
            Ok(path)
        }
        None => notes_dir(app),
    }
}

fn sanitize_stem(title: &str) -> String {
    let cleaned: String = title
        .chars()
        .map(|c| match c {
            '\\' | '/' | ':' | '*' | '?' | '"' | '<' | '>' | '|' => ' ',
            c if (c as u32) < 0x20 => ' ',
            c => c,
        })
        .collect();
    let trimmed = cleaned.trim().trim_end_matches(['.', ' ']);
    let stem: String = trimmed.chars().take(80).collect();
    if stem.is_empty() {
        return "Sem título".to_string();
    }
    if WINDOWS_RESERVED_NAMES.contains(&stem.to_uppercase().as_str()) {
        return format!("{stem}_");
    }
    stem
}

fn is_txt(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .is_some_and(|e| e.eq_ignore_ascii_case("txt"))
}

fn validate_txt_path(path: &Path) -> Result<(), String> {
    if path.is_absolute() && is_txt(path) {
        Ok(())
    } else {
        Err("caminho inválido".to_string())
    }
}

fn same_path(a: &Path, b: Option<&Path>) -> bool {
    match b {
        Some(b) if cfg!(windows) => {
            a.to_string_lossy().to_lowercase() == b.to_string_lossy().to_lowercase()
        }
        Some(b) => a == b,
        None => false,
    }
}

fn unique_path(dir: &Path, stem: &str, current: Option<&Path>) -> PathBuf {
    let first = dir.join(format!("{stem}.txt"));
    if same_path(&first, current) || !first.exists() {
        return first;
    }
    let mut i = 2;
    loop {
        let candidate = dir.join(format!("{stem} ({i}).txt"));
        if same_path(&candidate, current) || !candidate.exists() {
            return candidate;
        }
        i += 1;
    }
}

#[tauri::command]
fn save_note(
    app: tauri::AppHandle,
    path: Option<String>,
    title: String,
    content: String,
    dir: Option<String>,
) -> Result<String, String> {
    let stem = sanitize_stem(&title);

    let target = match path {
        None => {
            let dir = resolve_dir(&app, dir)?;
            unique_path(&dir, &stem, None)
        }
        Some(current) => {
            let current_path = PathBuf::from(&current);
            validate_txt_path(&current_path)?;
            let dir = current_path
                .parent()
                .ok_or_else(|| "caminho inválido".to_string())?;
            let target = unique_path(dir, &stem, Some(&current_path));
            if target != current_path && current_path.exists() {
                fs::rename(&current_path, &target).map_err(|e| e.to_string())?;
            }
            target
        }
    };

    fs::write(&target, content).map_err(|e| e.to_string())?;
    Ok(target.to_string_lossy().into_owned())
}

#[tauri::command]
fn read_note(path: String) -> Result<Note, String> {
    let p = PathBuf::from(&path);
    validate_txt_path(&p)?;
    let content = fs::read_to_string(&p).map_err(|e| e.to_string())?;
    let title = p
        .file_stem()
        .map(|s| s.to_string_lossy().into_owned())
        .unwrap_or_default();
    Ok(Note {
        path,
        title,
        content,
    })
}

#[tauri::command]
fn delete_note(path: String) -> Result<(), String> {
    let p = PathBuf::from(&path);
    validate_txt_path(&p)?;
    if !p.is_file() {
        return Err("nota não encontrada".to_string());
    }
    trash::delete(&p).map_err(|e| e.to_string())
}

#[tauri::command]
fn list_notes(
    app: tauri::AppHandle,
    query: Option<String>,
    dir: Option<String>,
) -> Result<Vec<NoteMeta>, String> {
    let dir = resolve_dir(&app, dir)?;
    let query = query
        .map(|q| q.trim().to_lowercase())
        .filter(|q| !q.is_empty());
    let mut notes = Vec::new();

    for entry in fs::read_dir(&dir).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        if !is_txt(&path) || !path.is_file() {
            continue;
        }

        let title = path
            .file_stem()
            .map(|s| s.to_string_lossy().into_owned())
            .unwrap_or_default();
        let content = fs::read_to_string(&path).unwrap_or_default();

        if let Some(q) = &query {
            let matches = title.to_lowercase().contains(q) || content.to_lowercase().contains(q);
            if !matches {
                continue;
            }
        }

        let modified_ms = entry
            .metadata()
            .and_then(|m| m.modified())
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);

        let preview = content
            .lines()
            .find(|l| !l.trim().is_empty())
            .map(|l| l.trim().chars().take(80).collect::<String>())
            .unwrap_or_default();

        notes.push(NoteMeta {
            path: path.to_string_lossy().into_owned(),
            title,
            preview,
            modified_ms,
        });
    }

    notes.sort_by(|a, b| b.modified_ms.cmp(&a.modified_ms));
    Ok(notes)
}

struct PendingFile(Mutex<Option<String>>);

fn file_from_args(args: &[String], cwd: &Path) -> Option<String> {
    let arg = args.iter().skip(1).find(|a| !a.starts_with('-'))?;
    let path = fs::canonicalize(cwd.join(arg)).ok()?;
    if !path.is_file() || !is_txt(&path) {
        return None;
    }
    Some(path.to_string_lossy().into_owned())
}

#[tauri::command]
fn take_pending_file(state: tauri::State<PendingFile>) -> Option<String> {
    state.0.lock().ok()?.take()
}

#[tauri::command]
fn notes_dir_path(app: tauri::AppHandle, dir: Option<String>) -> Result<String, String> {
    Ok(resolve_dir(&app, dir)?.to_string_lossy().into_owned())
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct WindowPreferences {
    button_layout: String,
    text_scale: f64,
}

#[cfg(target_os = "linux")]
#[tauri::command]
fn window_preferences() -> Option<WindowPreferences> {
    use gio::prelude::SettingsExt;

    // Settings::new encerra o programa quando o esquema não está instalado.
    let settings = |schema: &str| {
        gio::SettingsSchemaSource::default()?.lookup(schema, true)?;
        Some(gio::Settings::new(schema))
    };
    Some(WindowPreferences {
        button_layout: settings("org.gnome.desktop.wm.preferences")?
            .string("button-layout")
            .into(),
        text_scale: settings("org.gnome.desktop.interface")?.double("text-scaling-factor"),
    })
}

#[cfg(not(target_os = "linux"))]
#[tauri::command]
fn window_preferences() -> Option<WindowPreferences> {
    None
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let args: Vec<String> = std::env::args().collect();
    let cwd = std::env::current_dir().unwrap_or_default();
    let pending = file_from_args(&args, &cwd);

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, argv, cwd| {
            if let Some(path) = file_from_args(&argv, Path::new(&cwd)) {
                let _ = app.emit("open-file", path);
            }
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        .manage(PendingFile(Mutex::new(pending)))
        .invoke_handler(tauri::generate_handler![
            save_note,
            read_note,
            delete_note,
            list_notes,
            notes_dir_path,
            take_pending_file,
            window_preferences
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
