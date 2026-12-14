import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 75;

/**
 * Compresses JPEG/PNG image buffers on Windows using built-in System.Drawing.
 * Falls back safely to the original buffer on non-Windows or if compression fails/expands size.
 */
export const compressImageBuffer = async (buffer, mimetype, originalExt = '.jpg') => {
  const compressible = new Set(['image/jpeg', 'image/jpg', 'image/png']);
  if (process.platform !== 'win32' || !compressible.has(mimetype)) {
    return { buffer, ext: originalExt, mimetype };
  }

  const tempId = crypto.randomBytes(6).toString('hex');
  const inputPath = path.join(os.tmpdir(), `wz-in-${tempId}${originalExt}`);
  const outputPath = path.join(os.tmpdir(), `wz-out-${tempId}.jpg`);

  try {
    await fs.promises.writeFile(inputPath, buffer);

    const script = `
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('${inputPath.replace(/'/g, "''")}')
try {
  $w = $img.Width
  $h = $img.Height
  if ($w -gt ${MAX_DIMENSION} -or $h -gt ${MAX_DIMENSION}) {
    $ratio = [Math]::Min(${MAX_DIMENSION} / $w, ${MAX_DIMENSION} / $h)
    $nw = [int][Math]::Round($w * $ratio)
    $nh = [int][Math]::Round($h * $ratio)
  } else {
    $nw = $w
    $nh = $h
  }
  $bmp = New-Object System.Drawing.Bitmap($nw, $nh)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, 0, 0, $nw, $nh)
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]${JPEG_QUALITY})
  $bmp.Save('${outputPath.replace(/'/g, "''")}', $codec, $encParams)
  $g.Dispose()
  $bmp.Dispose()
} finally {
  $img.Dispose()
}
`;

    await execFileAsync('powershell', ['-NoProfile', '-NonInteractive', '-Command', script], {
      timeout: 10000,
    });

    const compressed = await fs.promises.readFile(outputPath);
    if (compressed.length > 0 && compressed.length < buffer.length) {
      return { buffer: compressed, ext: '.jpg', mimetype: 'image/jpeg' };
    }
    return { buffer, ext: originalExt, mimetype };
  } catch {
    return { buffer, ext: originalExt, mimetype };
  } finally {
    await fs.promises.unlink(inputPath).catch(() => {});
    await fs.promises.unlink(outputPath).catch(() => {});
  }
};
