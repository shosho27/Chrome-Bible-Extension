#!/usr/bin/env swift
import AppKit
import Foundation

let fm = FileManager.default
let rootDir = URL(fileURLWithPath: fm.currentDirectoryPath)

if CommandLine.arguments.contains("--version") {
    let manifestURL = rootDir.appendingPathComponent("manifest.json")
    var ver = "0.2.0"
    if let data = try? Data(contentsOf: manifestURL),
       let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
       let v = json["version"] as? String {
        ver = v
    }
    print("generate-icons.swift (Chrome Bible Extension v\(ver))")
    exit(0)
}

let preferredSource = rootDir.appendingPathComponent("icon/app.png").path
let fallbackSource = rootDir.appendingPathComponent("assets/source-icon.jpg").path
let sourcePath = fm.fileExists(atPath: preferredSource) ? preferredSource : fallbackSource

guard let srcImg = NSImage(contentsOfFile: sourcePath),
      let tiff = srcImg.tiffRepresentation,
      let srcRep = NSBitmapImageRep(data: tiff),
      let cgImage = srcRep.cgImage else {
    fputs("Error: Could not load assets/source-icon.jpg\n", stderr)
    exit(1)
}

let w = srcRep.pixelsWide
let h = srcRep.pixelsHigh

// Measure exact book artwork bounds against off-white backdrop
var minX = w, minY = h, maxX = 0, maxY = 0
for y in 0..<h {
    for x in 0..<w {
        if let c = srcRep.colorAt(x: x, y: y)?.usingColorSpace(.sRGB) {
            if c.redComponent < 0.91 || c.greenComponent < 0.91 || (c.blueComponent - c.redComponent) > 0.035 {
                if x < minX { minX = x }
                if y < minY { minY = y }
                if x > maxX { maxX = x }
                if y > maxY { maxY = y }
            }
        }
    }
}

let artW = maxX - minX + 1
let artH = maxY - minY + 1
let centerX = Double(minX) + Double(artW) / 2.0
let centerY = Double(minY) + Double(artH) / 2.0

// Square crop tightly framing the book with subtle breathing margin (~6% padding)
let side = Double(max(artW, artH)) * 1.12
let cropX = max(0.0, centerX - side / 2.0)
let cropY = max(0.0, centerY - side / 2.0)
let cropSide = min(side, Double(w) - cropX, Double(h) - cropY)
let cropRect = CGRect(x: cropX, y: cropY, width: cropSide, height: cropSide)

guard let croppedCG = cgImage.cropping(to: cropRect) else {
    fputs("Error: Could not crop CGImage\n", stderr)
    exit(1)
}

func writeRoundedPNG(cgImg: CGImage, pixelSize: Int, cornerFraction: CGFloat, destURL: URL) throws {
    guard let bitmap = NSBitmapImageRep(
        bitmapDataPlanes: nil,
        pixelsWide: pixelSize,
        pixelsHigh: pixelSize,
        bitsPerSample: 8,
        samplesPerPixel: 4,
        hasAlpha: true,
        isPlanar: false,
        colorSpaceName: .deviceRGB,
        bytesPerRow: 0,
        bitsPerPixel: 0
    ) else {
        throw NSError(domain: "IconGen", code: 1)
    }
    bitmap.size = NSSize(width: pixelSize, height: pixelSize)

    NSGraphicsContext.saveGraphicsState()
    guard let ctx = NSGraphicsContext(bitmapImageRep: bitmap) else {
        throw NSError(domain: "IconGen", code: 2)
    }
    ctx.imageInterpolation = .high
    NSGraphicsContext.current = ctx

    let rect = NSRect(x: 0, y: 0, width: CGFloat(pixelSize), height: CGFloat(pixelSize))
    let radius = CGFloat(pixelSize) * cornerFraction
    let clipPath = NSBezierPath(roundedRect: rect, xRadius: radius, yRadius: radius)
    clipPath.addClip()

    let nsImg = NSImage(cgImage: croppedCG, size: NSSize(width: croppedCG.width, height: croppedCG.height))
    nsImg.draw(in: rect, from: .zero, operation: .copy, fraction: 1.0)

    NSGraphicsContext.restoreGraphicsState()

    guard let pngData = bitmap.representation(using: .png, properties: [:]) else {
        throw NSError(domain: "IconGen", code: 3)
    }
    try fm.createDirectory(at: destURL.deletingLastPathComponent(), withIntermediateDirectories: true)
    try pngData.write(to: destURL)
}

let sizes = [16, 32, 48, 128]
for s in sizes {
    let outURL = rootDir.appendingPathComponent("icons/icon-\(s).png")
    try writeRoundedPNG(cgImg: croppedCG, pixelSize: s, cornerFraction: 0.22, destURL: outURL)
    print("Wrote icons/icon-\(s).png (\(s)x\(s))")
}

// Header brand mark in side panel (64x64 crisp @2x for 28px display)
let logoURL = rootDir.appendingPathComponent("sidepanel/assets/logo.png")
try writeRoundedPNG(cgImg: croppedCG, pixelSize: 64, cornerFraction: 0.22, destURL: logoURL)
print("Wrote sidepanel/assets/logo.png (64x64)")
