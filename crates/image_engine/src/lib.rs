use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize)]
pub struct ImageMetadata {
    pub width: u32,
    pub height: u32,
    pub aspect_ratio: f32,
    pub format: String,
}

#[wasm_bindgen]
pub fn inspect_image_dimensions(width: u32, height: u32) -> Result<JsValue, JsValue> {
    if width == 0 || height == 0 {
        return Err(JsValue::from_str("Dimensions must be positive"));
    }
    let meta = ImageMetadata {
        width,
        height,
        aspect_ratio: width as f32 / height as f32,
        format: "raster".to_string(),
    };
    Ok(serde_wasm_bindgen::to_value(&meta).unwrap_or(JsValue::NULL))
}

#[wasm_bindgen]
pub fn compute_aspect_fit(src_w: u32, src_h: u32, max_w: u32, max_h: u32) -> Vec<u32> {
    let ratio = (src_w as f32 / src_h as f32).max(0.001);
    let mut w = max_w;
    let mut h = (w as f32 / ratio).round() as u32;
    if h > max_h {
        h = max_h;
        w = (h as f32 * ratio).round() as u32;
    }
    vec![w, h]
}
