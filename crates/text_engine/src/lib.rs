use wasm_bindgen::prelude::*;
use unicode_segmentation::UnicodeSegmentation;

#[wasm_bindgen]
pub fn count_words(text: &str) -> usize {
    text.unicode_words().count()
}

#[wasm_bindgen]
pub fn to_slug(text: &str) -> String {
    let mut out = String::new();
    let mut last_dash = true;
    for c in text.chars() {
        if c.is_alphanumeric() {
            out.push(c.to_ascii_lowercase());
            last_dash = false;
        } else if !last_dash {
            out.push('-');
            last_dash = true;
        }
    }
    if out.ends_with('-') {
        out.pop();
    }
    out
}
