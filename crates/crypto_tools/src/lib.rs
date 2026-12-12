use wasm_bindgen::prelude::*;
use sha2::{Sha256, Sha512, Digest};
use base64::{Engine as _, engine::general_purpose};

#[wasm_bindgen]
pub fn sha256_hash(data: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(data.as_bytes());
    let result = hasher.finalize();
    hex::encode(result)
}

#[wasm_bindgen]
pub fn sha512_hash(data: &str) -> String {
    let mut hasher = Sha512::new();
    hasher.update(data.as_bytes());
    let result = hasher.finalize();
    hex::encode(result)
}

#[wasm_bindgen]
pub fn base64_encode(data: &str, url_safe: bool) -> String {
    if url_safe {
        general_purpose::URL_SAFE.encode(data.as_bytes())
    } else {
        general_purpose::STANDARD.encode(data.as_bytes())
    }
}

#[wasm_bindgen]
pub fn base64_decode(data: &str, url_safe: bool) -> Result<String, JsValue> {
    let bytes = if url_safe {
        general_purpose::URL_SAFE.decode(data.as_bytes())
    } else {
        general_purpose::STANDARD.decode(data.as_bytes())
    }.map_err(|e| JsValue::from_str(&e.to_string()))?;

    String::from_utf8(bytes).map_err(|e| JsValue::from_str(&e.to_string()))
}
