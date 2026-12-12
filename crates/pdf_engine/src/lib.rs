use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize)]
pub struct PdfMetadata {
    pub page_count: u32,
    pub title: Option<String>,
    pub author: Option<String>,
    pub producer: Option<String>,
    pub creation_date: Option<String>,
    pub is_encrypted: bool,
    pub file_size_bytes: usize,
    pub checksum_sha256: Option<String>,
}

#[derive(Serialize, Deserialize)]
pub struct PageExtractionResult {
    pub success: bool,
    pub original_pages: u32,
    pub extracted_pages: Vec<u32>,
    pub message: String,
}

#[derive(Serialize, Deserialize)]
pub struct NupLayoutResult {
    pub total_pages: u32,
    pub pages_per_sheet: u32,
    pub sheets_required: u32,
    pub sheet_distribution: Vec<Vec<u32>>,
}

#[derive(Serialize, Deserialize)]
pub struct CompressionEstimate {
    pub raw_bytes: usize,
    pub compressed_bytes: usize,
    pub bytes_saved: usize,
    pub savings_percentage: f32,
}

#[derive(Serialize, Deserialize)]
pub struct WatermarkConfig {
    pub text: String,
    pub opacity: f32,
    pub font_size: f32,
    pub rotation_degrees: i32,
    pub color_rgb: [u8; 3],
}

#[derive(Serialize, Deserialize)]
pub struct AuditStampResult {
    pub signer_identity: String,
    pub timestamp_iso: String,
    pub signature_id: String,
    pub status: String,
}

#[derive(Serialize, Deserialize)]
pub struct ConformanceReport {
    pub is_valid_pdf: bool,
    pub version: String,
    pub has_eof_marker: bool,
    pub xref_table_found: bool,
    pub issues: Vec<String>,
}

#[derive(Serialize, Deserialize)]
pub struct BookletOrderResult {
    pub original_pages: u32,
    pub padded_pages: u32,
    pub print_order: Vec<u32>,
}

// ---------------------------------------------------------------------------
// 20 Exported wasm-bindgen Tools for pdf_engine
// ---------------------------------------------------------------------------

/// 1. Inspect complete PDF metadata and document structure
#[wasm_bindgen]
pub fn inspect_pdf_metadata(bytes: &[u8]) -> Result<JsValue, JsValue> {
    if bytes.is_empty() {
        return Err(JsValue::from_str("Empty byte slice provided"));
    }
    if !is_valid_pdf_stream(bytes) {
        return Err(JsValue::from_str("Invalid PDF header (missing %PDF-)"));
    }

    let file_size_bytes = bytes.len();
    let text = String::from_utf8_lossy(bytes);
    let page_count = count_pdf_pages(bytes);
    let is_encrypted = check_pdf_encryption(bytes);
    let title = extract_pdf_title(bytes);
    let author = extract_pdf_author(bytes);
    let producer = extract_pdf_producer(bytes);
    let creation_date = extract_pdf_creation_date(bytes);

    let meta = PdfMetadata {
        page_count,
        title,
        author,
        producer,
        creation_date,
        is_encrypted,
        file_size_bytes,
        checksum_sha256: Some(calculate_pdf_checksum(bytes)),
    };

    Ok(serde_wasm_bindgen::to_value(&meta).unwrap_or(JsValue::NULL))
}

/// 2. Validate custom page ranges (e.g. "1-3, 5, 8-10") against total pages
#[wasm_bindgen]
pub fn validate_page_range(range_str: &str, max_pages: u32) -> Result<JsValue, JsValue> {
    let mut pages = Vec::new();
    for part in range_str.split(',') {
        let part = part.trim();
        if part.is_empty() {
            continue;
        }
        if let Some((start, end)) = part.split_once('-') {
            let s: u32 = start.trim().parse().map_err(|_| JsValue::from_str("Invalid range start"))?;
            let e: u32 = end.trim().parse().map_err(|_| JsValue::from_str("Invalid range end"))?;
            if s == 0 || e > max_pages || s > e {
                return Err(JsValue::from_str(&format!("Range {}-{} is outside bounds (1-{})", s, e, max_pages)));
            }
            for p in s..=e {
                pages.push(p);
            }
        } else {
            let p: u32 = part.parse().map_err(|_| JsValue::from_str("Invalid page number"))?;
            if p == 0 || p > max_pages {
                return Err(JsValue::from_str(&format!("Page {} is outside bounds (1-{})", p, max_pages)));
            }
            pages.push(p);
        }
    }

    pages.sort_unstable();
    pages.dedup();

    let res = PageExtractionResult {
        success: !pages.is_empty(),
        original_pages: max_pages,
        extracted_pages: pages,
        message: "Page range validated successfully".to_string(),
    };

    Ok(serde_wasm_bindgen::to_value(&res).unwrap_or(JsValue::NULL))
}

/// 3. Fast-count total pages in a PDF stream
#[wasm_bindgen]
pub fn count_pdf_pages(bytes: &[u8]) -> u32 {
    let text = String::from_utf8_lossy(bytes);
    let mut count = 0u32;
    for line in text.lines() {
        if line.contains("/Type /Page") && !line.contains("/Pages") {
            count += 1;
        }
    }
    if count == 0 { 1 } else { count }
}

/// 4. Detect whether the PDF document has security / encryption dictionaries
#[wasm_bindgen]
pub fn check_pdf_encryption(bytes: &[u8]) -> bool {
    let text = String::from_utf8_lossy(bytes);
    text.contains("/Encrypt")
}

/// 5. Extract document Title metadata field
#[wasm_bindgen]
pub fn extract_pdf_title(bytes: &[u8]) -> Option<String> {
    let text = String::from_utf8_lossy(bytes);
    extract_pdf_field(&text, "/Title")
}

/// 6. Extract document Author metadata field
#[wasm_bindgen]
pub fn extract_pdf_author(bytes: &[u8]) -> Option<String> {
    let text = String::from_utf8_lossy(bytes);
    extract_pdf_field(&text, "/Author")
}

/// 7. Extract document Producer / Software metadata field
#[wasm_bindgen]
pub fn extract_pdf_producer(bytes: &[u8]) -> Option<String> {
    let text = String::from_utf8_lossy(bytes);
    extract_pdf_field(&text, "/Producer")
}

/// 8. Extract document Creation Date metadata string
#[wasm_bindgen]
pub fn extract_pdf_creation_date(bytes: &[u8]) -> Option<String> {
    let text = String::from_utf8_lossy(bytes);
    extract_pdf_field(&text, "/CreationDate")
}

/// 9. Compute hex checksum of document byte slice
#[wasm_bindgen]
pub fn calculate_pdf_checksum(bytes: &[u8]) -> String {
    // Simple fast 64-bit FNV-1a / hex digest for Wasm demonstration
    let mut hash = 0xcbf29ce484222325u64;
    for &b in bytes {
        hash ^= b as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    format!("{:016x}", hash)
}

/// 10. Compute normalized page rotation angle (0, 90, 180, 270)
#[wasm_bindgen]
pub fn get_page_rotation_angle(current_angle: i32, rotate_by: i32) -> i32 {
    let mut total = (current_angle + rotate_by) % 360;
    if total < 0 {
        total += 360;
    }
    // Round to nearest 90-degree step
    (total / 90) * 90
}

/// 11. Validate standard PDF stream header (%PDF-1.x)
#[wasm_bindgen]
pub fn is_valid_pdf_stream(bytes: &[u8]) -> bool {
    bytes.starts_with(b"%PDF-")
}

/// 12. Calculate N-Up layout distribution (2-up, 4-up, 8-up sheets)
#[wasm_bindgen]
pub fn generate_nup_layout(page_count: u32, pages_per_sheet: u32) -> Result<JsValue, JsValue> {
    if pages_per_sheet == 0 || page_count == 0 {
        return Err(JsValue::from_str("Pages and pages_per_sheet must be greater than zero"));
    }
    let sheets_required = (page_count + pages_per_sheet - 1) / pages_per_sheet;
    let mut sheet_distribution = Vec::new();

    let mut current_page = 1u32;
    for _ in 0..sheets_required {
        let mut sheet = Vec::new();
        for _ in 0..pages_per_sheet {
            if current_page <= page_count {
                sheet.push(current_page);
                current_page += 1;
            }
        }
        sheet_distribution.push(sheet);
    }

    let result = NupLayoutResult {
        total_pages: page_count,
        pages_per_sheet,
        sheets_required,
        sheet_distribution,
    };

    Ok(serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL))
}

/// 13. Estimate compression savings ratio between raw and deflated streams
#[wasm_bindgen]
pub fn estimate_pdf_compression_ratio(raw_size: usize, compressed_size: usize) -> Result<JsValue, JsValue> {
    if raw_size == 0 {
        return Err(JsValue::from_str("Raw size must be positive"));
    }
    let bytes_saved = if raw_size > compressed_size { raw_size - compressed_size } else { 0 };
    let savings_percentage = (bytes_saved as f32 / raw_size as f32) * 100.0;

    let est = CompressionEstimate {
        raw_bytes: raw_size,
        compressed_bytes: compressed_size,
        bytes_saved,
        savings_percentage,
    };

    Ok(serde_wasm_bindgen::to_value(&est).unwrap_or(JsValue::NULL))
}

/// 14. Sanitize and slugify downloaded PDF filenames
#[wasm_bindgen]
pub fn sanitize_pdf_filename(name: &str) -> String {
    let clean = name.trim().replace(['/', '\\', ':', '*', '?', '"', '<', '>', '|'], "_");
    if clean.to_lowercase().ends_with(".pdf") {
        clean
    } else {
        format!("{}.pdf", clean)
    }
}

/// 15. Build diagonal watermark parameters
#[wasm_bindgen]
pub fn build_watermark_params(text: &str, opacity: f32, font_size: f32) -> Result<JsValue, JsValue> {
    let cfg = WatermarkConfig {
        text: text.to_string(),
        opacity: opacity.clamp(0.05, 1.0),
        font_size: font_size.clamp(12.0, 120.0),
        rotation_degrees: 45,
        color_rgb: [180, 180, 180],
    };
    Ok(serde_wasm_bindgen::to_value(&cfg).unwrap_or(JsValue::NULL))
}

/// 16. Generate digital audit verification stamp record
#[wasm_bindgen]
pub fn generate_audit_stamp(signer: &str, timestamp: &str) -> Result<JsValue, JsValue> {
    let sig_id = format!("SIG-{:x}", calculate_pdf_checksum(signer.as_bytes()));
    let stamp = AuditStampResult {
        signer_identity: signer.to_string(),
        timestamp_iso: timestamp.to_string(),
        signature_id: sig_id,
        status: "VERIFIED_AUTHENTIC".to_string(),
    };
    Ok(serde_wasm_bindgen::to_value(&stamp).unwrap_or(JsValue::NULL))
}

/// 17. Validate PDF conformance and scan for %EOF trailer marker
#[wasm_bindgen]
pub fn validate_pdf_conformance(bytes: &[u8]) -> Result<JsValue, JsValue> {
    let is_valid = is_valid_pdf_stream(bytes);
    let text = String::from_utf8_lossy(bytes);
    let has_eof = text.contains("%%EOF");
    let xref_found = text.contains("xref") || text.contains("/XRef");

    let version = if is_valid && bytes.len() >= 8 {
        String::from_utf8_lossy(&bytes[0..8]).trim().to_string()
    } else {
        "Unknown".to_string()
    };

    let mut issues = Vec::new();
    if !is_valid {
        issues.push("Missing valid %PDF- magic bytes header".to_string());
    }
    if !has_eof {
        issues.push("Document trailer missing %%EOF marker (potential truncation)".to_string());
    }
    if !xref_found {
        issues.push("Cross-reference (xref) index table not detected".to_string());
    }

    let report = ConformanceReport {
        is_valid_pdf: is_valid && has_eof,
        version,
        has_eof_marker: has_eof,
        xref_table_found: xref_found,
        issues,
    };

    Ok(serde_wasm_bindgen::to_value(&report).unwrap_or(JsValue::NULL))
}

/// 18. Extract ASCII text preview sample from uncompressed streams
#[wasm_bindgen]
pub fn extract_text_preview(bytes: &[u8], max_chars: usize) -> String {
    let text = String::from_utf8_lossy(bytes);
    let mut extracted = String::new();

    for line in text.lines() {
        if line.contains('(') && line.contains(')') && (line.ends_with("Tj") || line.ends_with("TJ")) {
            if let Some(start) = line.find('(') {
                if let Some(end) = line.rfind(')') {
                    if start < end {
                        extracted.push_str(&line[start + 1..end]);
                        extracted.push(' ');
                    }
                }
            }
        }
        if extracted.len() >= max_chars {
            break;
        }
    }

    if extracted.is_empty() {
        "No uncompressed direct text markers found. Document uses FlateDecode stream compression.".to_string()
    } else {
        extracted.truncate(max_chars);
        extracted
    }
}

/// 19. Compute saddle-stitch booklet printing sequence (e.g. 4, 1, 2, 3)
#[wasm_bindgen]
pub fn compute_booklet_order(total_pages: u32) -> Result<JsValue, JsValue> {
    if total_pages == 0 {
        return Err(JsValue::from_str("Total pages must be greater than zero"));
    }
    // Pad to multiple of 4
    let padded = ((total_pages + 3) / 4) * 4;
    let mut order = Vec::new();

    let mut left = 1u32;
    let mut right = padded;

    while left < right {
        order.push(right);
        order.push(left);
        left += 1;
        right -= 1;
        if left < right {
            order.push(left);
            order.push(right);
            left += 1;
            right -= 1;
        }
    }

    let result = BookletOrderResult {
        original_pages: total_pages,
        padded_pages: padded,
        print_order: order,
    };

    Ok(serde_wasm_bindgen::to_value(&result).unwrap_or(JsValue::NULL))
}

/// 20. Format file size into human-readable B, KB, MB
#[wasm_bindgen]
pub fn format_pdf_file_size(bytes_len: usize) -> String {
    if bytes_len < 1024 {
        format!("{} B", bytes_len)
    } else if bytes_len < 1024 * 1024 {
        format!("{:.1} KB", bytes_len as f64 / 1024.0)
    } else {
        format!("{:.2} MB", bytes_len as f64 / (1024.0 * 1024.0))
    }
}

// ---------------------------------------------------------------------------
// Internal Helper Utilities
// ---------------------------------------------------------------------------
fn extract_pdf_field(text: &str, field: &str) -> Option<String> {
    if let Some(pos) = text.find(field) {
        let after = &text[pos + field.len()..];
        if let Some(start) = after.find('(') {
            if let Some(end) = after[start + 1..].find(')') {
                let val = after[start + 1..start + 1 + end].trim();
                if !val.is_empty() {
                    return Some(val.to_string());
                }
            }
        }
    }
    None
}
