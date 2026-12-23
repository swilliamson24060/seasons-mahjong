// Puts the trailer's frames and music together as an MP4, H.264 and AAC,
// with macOS's own encoder. tools/trailer.mjs builds and runs it:
//
//   encode <folder> <frames> <frames a second> <film.mp4>
//
// The folder holds music.pcm, 16-bit stereo at 48,000 samples a second, and
// the frames, 00000.jpg on, or will: each is waited for, and deleted once
// it's in the film.

import AVFoundation
import CoreGraphics
import ImageIO

func fail(_ why: String) -> Never {
  FileHandle.standardError.write("\(why)\n".data(using: .utf8)!)
  exit(1)
}

let args = CommandLine.arguments
guard args.count == 5, let frames = Int(args[2]), let fps = Int32(args[3]) else { fail("encode <folder> <frames> <fps> <film.mp4>") }
let folder = URL(fileURLWithPath: args[1])
let (width, height) = (1920, 1080)

let writer = try AVAssetWriter(outputURL: URL(fileURLWithPath: args[4]), fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let video = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264,
  AVVideoWidthKey: width,
  AVVideoHeightKey: height,
  AVVideoColorPropertiesKey: [
    AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
    AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
    AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
  ],
  AVVideoCompressionPropertiesKey: [
    AVVideoAverageBitRateKey: 16_000_000,
    AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    AVVideoExpectedSourceFrameRateKey: fps,
    AVVideoMaxKeyFrameIntervalKey: fps * 2,
  ],
])
let pixels = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: video, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
  kCVPixelBufferWidthKey as String: width,
  kCVPixelBufferHeightKey as String: height,
])
let audio = AVAssetWriterInput(mediaType: .audio, outputSettings: [
  AVFormatIDKey: kAudioFormatMPEG4AAC,
  AVSampleRateKey: 48000,
  AVNumberOfChannelsKey: 2,
  AVEncoderBitRateKey: 192_000,
])
writer.add(video)
writer.add(audio)
guard writer.startWriting() else { fail("\(writer.error!)") }
writer.startSession(atSourceTime: .zero)

let done = DispatchGroup()

done.enter()
var frame = 0
let colours = CGColorSpace(name: CGColorSpace.sRGB)!
video.requestMediaDataWhenReady(on: DispatchQueue(label: "video")) {
  while video.isReadyForMoreMediaData {
    if frame == frames {
      video.markAsFinished()
      done.leave()
      return
    }
    autoreleasepool {
      let file = folder.appendingPathComponent(String(format: "%05d.jpg", frame))
      var waited = 0
      while !FileManager.default.fileExists(atPath: file.path) {
        usleep(20_000)
        waited += 1
        if waited > 50 * 120 { fail("Frame \(frame) never came") }
      }
      guard let source = CGImageSourceCreateWithURL(file as CFURL, nil), let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else { fail("No frame \(frame)") }
      guard image.width == width, image.height == height else { fail("Frame \(frame) is \(image.width) by \(image.height)") }
      var made: CVPixelBuffer?
      CVPixelBufferPoolCreatePixelBuffer(nil, pixels.pixelBufferPool!, &made)
      guard let buffer = made else { fail("No room for frame \(frame)") }
      CVPixelBufferLockBaseAddress(buffer, [])
      let context = CGContext(data: CVPixelBufferGetBaseAddress(buffer), width: width, height: height, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(buffer), space: colours, bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
      context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
      CVPixelBufferUnlockBaseAddress(buffer, [])
      try? FileManager.default.removeItem(at: file)
      if !pixels.append(buffer, withPresentationTime: CMTime(value: CMTimeValue(frame), timescale: fps)) { fail("\(writer.error!)") }
    }
    frame += 1
  }
}

done.enter()
let music = try Data(contentsOf: folder.appendingPathComponent("music.pcm"))
var sound = AudioStreamBasicDescription(mSampleRate: 48000, mFormatID: kAudioFormatLinearPCM, mFormatFlags: kLinearPCMFormatFlagIsSignedInteger | kLinearPCMFormatFlagIsPacked, mBytesPerPacket: 4, mFramesPerPacket: 1, mBytesPerFrame: 4, mChannelsPerFrame: 2, mBitsPerChannel: 16, mReserved: 0)
var format: CMAudioFormatDescription?
CMAudioFormatDescriptionCreate(allocator: nil, asbd: &sound, layoutSize: 0, layout: nil, magicCookieSize: 0, magicCookie: nil, extensions: nil, formatDescriptionOut: &format)
var at = 0
audio.requestMediaDataWhenReady(on: DispatchQueue(label: "audio")) {
  while audio.isReadyForMoreMediaData {
    let size = min(4800 * 4, music.count - at)
    if size == 0 {
      audio.markAsFinished()
      done.leave()
      return
    }
    var block: CMBlockBuffer?
    CMBlockBufferCreateWithMemoryBlock(allocator: nil, memoryBlock: nil, blockLength: size, blockAllocator: nil, customBlockSource: nil, offsetToData: 0, dataLength: size, flags: kCMBlockBufferAssureMemoryNowFlag, blockBufferOut: &block)
    music.withUnsafeBytes { _ = CMBlockBufferReplaceDataBytes(with: $0.baseAddress! + at, blockBuffer: block!, offsetIntoDestination: 0, dataLength: size) }
    var sample: CMSampleBuffer?
    CMAudioSampleBufferCreateReadyWithPacketDescriptions(allocator: nil, dataBuffer: block!, formatDescription: format!, sampleCount: size / 4, presentationTimeStamp: CMTime(value: CMTimeValue(at / 4), timescale: 48000), packetDescriptions: nil, sampleBufferOut: &sample)
    if !audio.append(sample!) { fail("\(writer.error!)") }
    at += size
  }
}

done.wait()
let finished = DispatchSemaphore(value: 0)
writer.finishWriting { finished.signal() }
finished.wait()
if writer.status != .completed { fail("\(String(describing: writer.error))") }
