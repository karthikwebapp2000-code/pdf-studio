use wasm_bindgen::prelude::*;
use sha2::{Sha256, Digest};

#[wasm_bindgen]
pub fn format_json(raw: &str, indent_spaces: usize) -> Result<String, JsValue> {
    let parsed: serde_json::Value = serde_json::from_str(raw)
        .map_err(|e| JsValue::from_str(&format!("JSON syntax error: {}", e)))?;
    if indent_spaces == 0 {
        serde_json::to_string(&parsed).map_err(|e| JsValue::from_str(&e.to_string()))
    } else {
        serde_json::to_string_pretty(&parsed).map_err(|e| JsValue::from_str(&e.to_string()))
    }
}

#[wasm_bindgen]
pub fn compute_sha256_hex(input: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(input.as_bytes());
    let result = hasher.finalize();
    format!("{:x}", result)
}
