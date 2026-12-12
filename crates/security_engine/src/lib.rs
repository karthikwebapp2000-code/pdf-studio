use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn estimate_password_entropy(password: &str) -> u32 {
    if password.is_empty() {
        return 0;
    }
    let mut pool = 0u32;
    if password.chars().any(|c| c.is_ascii_lowercase()) { pool += 26; }
    if password.chars().any(|c| c.is_ascii_uppercase()) { pool += 26; }
    if password.chars().any(|c| c.is_ascii_digit()) { pool += 10; }
    if password.chars().any(|c| !c.is_ascii_alphanumeric()) { pool += 32; }
    if pool == 0 { return 0; }
    ((password.len() as f64) * (pool as f64).log2()).round() as u32
}

#[wasm_bindgen]
pub fn classify_hash(hex_str: &str) -> String {
    let trimmed = hex_str.trim();
    let is_hex = trimmed.chars().all(|c| c.is_ascii_hexdigit());
    if is_hex {
        match trimmed.len() {
            32 => return "MD5 (128-bit)".to_string(),
            40 => return "SHA-1 (160-bit)".to_string(),
            64 => return "SHA-256 (256-bit)".to_string(),
            128 => return "SHA-512 (512-bit)".to_string(),
            _ => {}
        }
    }
    format!("Unknown hash format ({} chars)", trimmed.len())
}
