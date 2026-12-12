use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize)]
pub struct WavInfo {
    pub valid_riff: bool,
    pub channels: u16,
    pub sample_rate: u32,
    pub bits_per_sample: u16,
    pub duration_seconds: f64,
}

#[wasm_bindgen]
pub fn parse_wav_header(bytes: &[u8]) -> Result<JsValue, JsValue> {
    if bytes.len() < 44 || &bytes[0..4] != b"RIFF" || &bytes[8..12] != b"WAVE" {
        return Err(JsValue::from_str("Invalid WAV/RIFF header"));
    }
    let channels = u16::from_le_bytes([bytes[22], bytes[23]]);
    let sample_rate = u32::from_le_bytes([bytes[24], bytes[25], bytes[26], bytes[27]]);
    let byte_rate = u32::from_le_bytes([bytes[28], bytes[29], bytes[30], bytes[31]]);
    let bits_per_sample = u16::from_le_bytes([bytes[34], bytes[35]]);
    let data_size = bytes.len().saturating_sub(44) as f64;
    let duration_seconds = if byte_rate > 0 { data_size / (byte_rate as f64) } else { 0.0 };

    let info = WavInfo {
        valid_riff: true,
        channels,
        sample_rate,
        bits_per_sample,
        duration_seconds,
    };
    Ok(serde_wasm_bindgen::to_value(&info).unwrap_or(JsValue::NULL))
}
