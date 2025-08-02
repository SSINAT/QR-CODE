"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import {
  Link,
  Download,
  AlertCircle,
  CheckCircle,
  Palette,
  List,
  LayoutTemplateIcon as Template,
  Globe,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Youtube,
  Mail,
  Phone,
  Wifi,
  Trash2,
  Settings,
  QrCode,
} from "lucide-react"
import QRCode from "qrcode.react"
import { getSupabaseClient } from "@/lib/supabase"

const VALID_IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp"]

interface QRTemplate {
  id: string
  name: string
  icon: React.ReactNode
  placeholder: string
  description: string
  prefix?: string
}

interface QRStyle {
  fgColor: string
  bgColor: string
  size: number
  level: "L" | "M" | "Q" | "H"
  includeMargin: boolean
}

interface BulkQRItem {
  id: string
  url: string
  label: string
  status: "pending" | "generated" | "error"
  qrValue?: string
  error?: string
}

const QR_TEMPLATES: QRTemplate[] = [
  {
    id: "website",
    name: "Website",
    icon: <Globe className="w-4 h-4" />,
    placeholder: "https://yourwebsite.com",
    description: "General website or landing page",
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: <Instagram className="w-4 h-4" />,
    placeholder: "username",
    description: "Instagram profile",
    prefix: "https://instagram.com/",
  },
  {
    id: "twitter",
    name: "Twitter/X",
    icon: <Twitter className="w-4 h-4" />,
    placeholder: "username",
    description: "Twitter/X profile",
    prefix: "https://twitter.com/",
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: <Facebook className="w-4 h-4" />,
    placeholder: "username",
    description: "Facebook profile or page",
    prefix: "https://facebook.com/",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: <Linkedin className="w-4 h-4" />,
    placeholder: "in/username",
    description: "LinkedIn profile",
    prefix: "https://linkedin.com/",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: <Youtube className="w-4 h-4" />,
    placeholder: "channel/username",
    description: "YouTube channel",
    prefix: "https://youtube.com/",
  },
  {
    id: "email",
    name: "Email",
    icon: <Mail className="w-4 h-4" />,
    placeholder: "contact@company.com",
    description: "Email address",
    prefix: "mailto:",
  },
  {
    id: "phone",
    name: "Phone",
    icon: <Phone className="w-4 h-4" />,
    placeholder: "+1234567890",
    description: "Phone number",
    prefix: "tel:",
  },
  {
    id: "wifi",
    name: "WiFi",
    icon: <Wifi className="w-4 h-4" />,
    placeholder: "WIFI:T:WPA;S:NetworkName;P:Password;;",
    description: "WiFi network credentials",
  },
]

const validateUrl = (url: string): { isValid: boolean; type: "website" | "image" | "special" | "invalid" } => {
  // Handle special formats
  if (url.startsWith("WIFI:") || url.startsWith("mailto:") || url.startsWith("tel:")) {
    return { isValid: true, type: "special" }
  }

  try {
    new URL(url)
    const hasImageExtension = VALID_IMAGE_EXTENSIONS.some((ext) => url.toLowerCase().includes(ext))
    return {
      isValid: true,
      type: hasImageExtension ? "image" : "website",
    }
  } catch {
    return { isValid: false, type: "invalid" }
  }
}

export default function QRGenerator() {
  const [activeTab, setActiveTab] = useState("single")
  const [singleUrl, setSingleUrl] = useState("")
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [templateInput, setTemplateInput] = useState("")
  const [qrValue, setQrValue] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // QR Styling
  const [qrStyle, setQrStyle] = useState<QRStyle>({
    fgColor: "#000000", // Black
    bgColor: "#FFFFFF", // White
    size: 200,
    level: "M",
    includeMargin: true,
  })

  // Bulk Processing
  const [bulkUrls, setBulkUrls] = useState("")
  const [bulkItems, setBulkItems] = useState<BulkQRItem[]>([])
  const [isProcessingBulk, setIsProcessingBulk] = useState(false)

  const handleTemplateSelect = (templateId: string) => {
    const template = QR_TEMPLATES.find((t) => t.id === templateId)
    if (template) {
      setSelectedTemplate(templateId)
      setTemplateInput("")
    }
  }

  const saveQrCodeHistory = async (content: string, type: string, label: string, style: QRStyle) => {
    setIsSaving(true)
    setError("")
    try {
      const supabase = getSupabaseClient()
      const { data, error: dbError } = await supabase.from("qr_codes").insert([
        {
          content: content,
          type: type,
          label: label,
          fg_color: style.fgColor,
          bg_color: style.bgColor,
          size: style.size,
          error_correction_level: style.level,
          // user_id: 'your-user-id-here' // Uncomment and set if you add authentication
        },
      ])

      if (dbError) {
        throw new Error(dbError.message)
      }
      console.log("QR code history saved:", data)
      setSuccess((prev) => prev + " History saved!")
    } catch (err) {
      setError((err instanceof Error ? err.message : "Failed to save history") + ". Please check Supabase setup.")
      console.error("Error saving QR code history:", err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleTemplateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!selectedTemplate || !templateInput.trim()) {
      setError("Please select a template and enter the required information")
      return
    }

    const template = QR_TEMPLATES.find((t) => t.id === selectedTemplate)
    if (!template) return

    let finalUrl = templateInput.trim()
    if (template.prefix && !templateInput.startsWith(template.prefix)) {
      finalUrl = `${template.prefix}${templateInput}`
    }

    setQrValue(finalUrl)
    setSuccess(`QR code generated successfully for ${template.name}!`)

    // Save to Supabase
    await saveQrCodeHistory(finalUrl, template.id, templateInput.trim(), qrStyle)
  }

  const handleSingleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!singleUrl.trim()) {
      setError("Please enter a URL")
      return
    }

    const validation = validateUrl(singleUrl)

    if (!validation.isValid) {
      setError("Please enter a valid URL (e.g., https://example.com)")
      return
    }

    setQrValue(singleUrl)
    const urlType = validation.type === "image" ? "image" : validation.type === "special" ? "special" : "website"
    setSuccess(`QR code generated successfully for ${urlType} URL!`)

    // Save to Supabase
    await saveQrCodeHistory(singleUrl, urlType, singleUrl, qrStyle)
  }

  const processBulkUrls = () => {
    setError("")
    setSuccess("")

    if (!bulkUrls.trim()) {
      setError("Please enter URLs for bulk processing")
      return
    }

    const lines = bulkUrls.split("\n").filter((line) => line.trim())

    if (lines.length === 0) {
      setError("No valid URLs found")
      return
    }

    if (lines.length > 50) {
      setError("Maximum 50 URLs allowed for bulk processing")
      return
    }

    setIsProcessingBulk(true)

    const items: BulkQRItem[] = lines.map((line, index) => {
      const parts = line.split(",").map((p) => p.trim())
      const url = parts[0]
      const label = parts[1] || `QR Code ${index + 1}`

      return {
        id: `bulk-${Date.now()}-${index}`,
        url,
        label,
        status: "pending",
      }
    })

    // Process items
    setTimeout(() => {
      const processedItems = items.map((item) => {
        const validation = validateUrl(item.url)

        if (validation.isValid) {
          return {
            ...item,
            status: "generated" as const,
            qrValue: item.url,
          }
        } else {
          return {
            ...item,
            status: "error" as const,
            error: "Invalid URL format",
          }
        }
      })

      setBulkItems(processedItems)
      setIsProcessingBulk(false)

      const successCount = processedItems.filter((item) => item.status === "generated").length
      const errorCount = processedItems.filter((item) => item.status === "error").length

      if (errorCount === 0) {
        setSuccess(`Successfully generated ${successCount} QR codes!`)
      } else {
        setSuccess(`Generated ${successCount} QR codes. ${errorCount} failed due to invalid URLs.`)
      }
    }, 2000)
  }

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!uploadedFile) {
      setError("Please select an image file")
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("image", uploadedFile)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Upload failed")
      }

      const fullUrl = `${window.location.origin}${data.url}`
      setQrValue(fullUrl)
      setSuccess("Image uploaded and QR code generated successfully!")

      // Save to Supabase
      await saveQrCodeHistory(fullUrl, "image", uploadedFile.name, qrStyle)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setIsUploading(false)
    }
  }

  const downloadQRCode = (canvasId = "qr-code", filename = "qr-code.png") => {
    const canvas = document.querySelector(`#${canvasId} canvas`) as HTMLCanvasElement
    if (canvas) {
      const url = canvas.toDataURL("image/png")
      const link = document.createElement("a")
      link.download = filename
      link.href = url
      link.click()
    }
  }

  const downloadBulkQRCode = async (item: BulkQRItem) => {
    if (!item.qrValue) return

    // Create a temporary canvas for this specific QR code
    const tempCanvas = document.createElement("canvas")
    const ctx = tempCanvas.getContext("2d")
    if (!ctx) return

    try {
      const QRCodeLib = await import("qrcode")
      await QRCodeLib.toCanvas(tempCanvas, item.qrValue, {
        width: qrStyle.size,
        color: {
          dark: qrStyle.fgColor,
          light: qrStyle.bgColor,
        },
        errorCorrectionLevel: qrStyle.level,
        margin: qrStyle.includeMargin ? 4 : 0,
      })

      const dataUrl = tempCanvas.toDataURL("image/png")
      const link = document.createElement("a")
      link.download = `qr-${item.label.replace(/[^a-zA-Z0-9]/g, "-")}.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error("Error generating QR code:", error)
    }
  }

  const downloadAllQRCodes = async () => {
    const validItems = bulkItems.filter((item) => item.status === "generated")

    for (let i = 0; i < validItems.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500)) // Delay between downloads
      await downloadBulkQRCode(validItems[i])
    }
  }

  const removeBulkItem = (id: string) => {
    setBulkItems((prev) => prev.filter((item) => item.id !== id))
  }

  const clearBulkItems = () => {
    setBulkItems([])
    setBulkUrls("")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp", "image/bmp"]
      if (!validTypes.includes(file.type)) {
        setError("Please select a valid image file (PNG, JPG, JPEG, GIF, WebP, or BMP)")
        return
      }

      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB")
        return
      }

      setUploadedFile(file)
      setError("")
    }
  }

  const resetQRStyle = () => {
    setQrStyle({
      fgColor: "#000000",
      bgColor: "#FFFFFF",
      size: 200,
      level: "M",
      includeMargin: true,
    })
  }

  const applyProfessionalStyle = () => {
    setQrStyle({
      fgColor: "#000000", // Black
      bgColor: "#FBBF24", // Yellow-400
      size: 250,
      level: "Q",
      includeMargin: true,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <QrCode className="w-10 h-10 text-yellow-600" />
            <h1 className="text-4xl font-bold text-black">Advanced QR Generator</h1>
          </div>
          <p className="text-lg text-black max-w-2xl mx-auto">
            Create professional QR codes with templates, bulk processing, custom styling, and file uploads. Perfect for
            businesses, events, and personal use.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="single" className="flex items-center gap-2">
              <Link className="w-4 h-4" />
              Single QR Code
            </TabsTrigger>
            <TabsTrigger value="templates" className="flex items-center gap-2">
              <Template className="w-4 h-4" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="bulk" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              Bulk Processing
            </TabsTrigger>
            <TabsTrigger value="styling" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Custom Styling
            </TabsTrigger>
          </TabsList>

          {/* Single QR Code Tab */}
          <TabsContent value="single" className="space-y-6">
            <div className="grid gap-8 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Link className="w-5 h-5" />
                    Generate Single QR Code
                  </CardTitle>
                  <CardDescription>Create a QR code from URL or upload an image file</CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="url" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="url">URL/Text</TabsTrigger>
                      <TabsTrigger value="upload">Upload File</TabsTrigger>
                    </TabsList>

                    <TabsContent value="url" className="space-y-4">
                      <form onSubmit={handleSingleUrlSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="singleUrl">URL or Text Content</Label>
                          <Input
                            id="singleUrl"
                            type="text"
                            placeholder="https://example.com, mailto:email@domain.com, tel:+1234567890"
                            value={singleUrl}
                            onChange={(e) => setSingleUrl(e.target.value)}
                            className="w-full"
                          />
                          <p className="text-sm text-gray-500">
                            Supports websites, emails, phones, WiFi credentials, and more
                          </p>
                        </div>
                        <Button type="submit" className="w-full" disabled={isSaving}>
                          {isSaving ? "Saving..." : "Generate QR Code"}
                        </Button>
                      </form>
                    </TabsContent>

                    <TabsContent value="upload" className="space-y-4">
                      <form onSubmit={handleFileUpload} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="imageFile">Upload Image</Label>
                          <Input
                            id="imageFile"
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="w-full"
                          />
                          {uploadedFile && (
                            <div className="flex items-center gap-2 text-sm text-green-600">
                              <CheckCircle className="w-4 h-4" />
                              Selected: {uploadedFile.name}
                            </div>
                          )}
                          <p className="text-sm text-gray-500">Max file size: 10MB</p>
                        </div>
                        <Button type="submit" className="w-full" disabled={isUploading || !uploadedFile || isSaving}>
                          {isUploading ? "Uploading..." : isSaving ? "Saving..." : "Upload & Generate QR"}
                        </Button>
                      </form>
                    </TabsContent>
                  </Tabs>

                  {/* Status Messages */}
                  {error && (
                    <Alert className="mt-4 border-red-200 bg-red-50">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-700">{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="mt-4 border-green-200 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-700">{success}</AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>

              {/* QR Code Display */}
              <Card>
                <CardHeader>
                  <CardTitle>Generated QR Code</CardTitle>
                  <CardDescription>
                    {qrValue ? "Scan or download your QR code" : "Your QR code will appear here"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                  {qrValue ? (
                    <>
                      <div id="qr-code" className="p-6 bg-white rounded-lg shadow-sm border">
                        <QRCode
                          value={qrValue}
                          size={qrStyle.size}
                          level={qrStyle.level}
                          includeMargin={qrStyle.includeMargin}
                          fgColor={qrStyle.fgColor}
                          bgColor={qrStyle.bgColor}
                        />
                      </div>

                      <div className="text-center space-y-3">
                        <p className="text-sm text-gray-600 break-all max-w-xs">
                          <strong>QR Code for:</strong> {qrValue}
                        </p>
                        <Button onClick={() => downloadQRCode()} className="flex items-center gap-2">
                          <Download className="w-4 h-4" />
                          Download QR Code
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                      <QrCode className="w-16 h-16 mb-4" />
                      <p className="text-center">Enter a URL or upload a file to generate a QR code</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            <div className="grid gap-8 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Template className="w-5 h-5" />
                    QR Code Templates
                  </CardTitle>
                  <CardDescription>Choose from pre-built templates for common use cases</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Template Selection */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">Select Template</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {QR_TEMPLATES.map((template) => (
                        <Button
                          key={template.id}
                          variant={selectedTemplate === template.id ? "default" : "outline"}
                          onClick={() => handleTemplateSelect(template.id)}
                          className="justify-start text-left h-auto p-4"
                        >
                          <div className="flex items-start gap-3">
                            {template.icon}
                            <div>
                              <div className="font-medium text-sm">{template.name}</div>
                              <div className="text-xs text-gray-500 mt-1">{template.description}</div>
                            </div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Template Input */}
                  {selectedTemplate && (
                    <form onSubmit={handleTemplateSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="templateInput">
                          {QR_TEMPLATES.find((t) => t.id === selectedTemplate)?.name} Information
                        </Label>
                        <Input
                          id="templateInput"
                          placeholder={QR_TEMPLATES.find((t) => t.id === selectedTemplate)?.placeholder}
                          value={templateInput}
                          onChange={(e) => setTemplateInput(e.target.value)}
                          className="w-full"
                        />
                        <p className="text-sm text-gray-500">
                          {QR_TEMPLATES.find((t) => t.id === selectedTemplate)?.description}
                        </p>
                      </div>
                      <Button type="submit" className="w-full" disabled={isSaving}>
                        {isSaving ? "Saving..." : "Generate QR Code"}
                      </Button>
                    </form>
                  )}

                  {/* Status Messages */}
                  {error && (
                    <Alert className="border-red-200 bg-red-50">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-700">{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="border-green-200 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-700">{success}</AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>

              {/* Template QR Display */}
              <Card>
                <CardHeader>
                  <CardTitle>Template QR Code</CardTitle>
                  <CardDescription>
                    {qrValue ? "Your template-generated QR code" : "Select a template to generate QR code"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                  {qrValue ? (
                    <>
                      <div id="template-qr-code" className="p-6 bg-white rounded-lg shadow-sm border">
                        <QRCode
                          value={qrValue}
                          size={qrStyle.size}
                          level={qrStyle.level}
                          includeMargin={qrStyle.includeMargin}
                          fgColor={qrStyle.fgColor}
                          bgColor={qrStyle.bgColor}
                        />
                      </div>

                      <div className="text-center space-y-3">
                        <p className="text-sm text-gray-600 break-all max-w-xs">
                          <strong>Template:</strong> {QR_TEMPLATES.find((t) => t.id === selectedTemplate)?.name}
                        </p>
                        <p className="text-sm text-gray-600 break-all max-w-xs">
                          <strong>Content:</strong> {qrValue}
                        </p>
                        <Button onClick={() => downloadQRCode("template-qr-code")} className="flex items-center gap-2">
                          <Download className="w-4 h-4" />
                          Download QR Code
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                      <Template className="w-16 h-16 mb-4" />
                      <p className="text-center">Select a template and fill in the information to generate QR code</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Bulk Processing Tab */}
          <TabsContent value="bulk" className="space-y-6">
            <div className="grid gap-8 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <List className="w-5 h-5" />
                    Bulk URL Processing
                  </CardTitle>
                  <CardDescription>Generate multiple QR codes at once (max 50 URLs)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bulkUrls">URLs (one per line)</Label>
                    <Textarea
                      id="bulkUrls"
                      placeholder={`https://example1.com,Website 1
https://example2.com,Website 2
mailto:contact@company.com,Contact Email
tel:+1234567890,Phone Number
WIFI:T:WPA;S:MyNetwork;P:MyPassword;;,WiFi Network`}
                      value={bulkUrls}
                      onChange={(e) => setBulkUrls(e.target.value)}
                      className="min-h-[200px]"
                    />
                    <p className="text-sm text-gray-500">
                      Format: URL,Label (optional). Supports websites, emails, phones, WiFi, etc.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={processBulkUrls} className="flex-1" disabled={isProcessingBulk}>
                      {isProcessingBulk ? "Processing..." : "Generate All QR Codes"}
                    </Button>
                    {bulkItems.length > 0 && (
                      <Button onClick={clearBulkItems} variant="outline">
                        Clear All
                      </Button>
                    )}
                  </div>

                  {bulkItems.length > 0 && (
                    <div className="flex gap-2">
                      <Button
                        onClick={downloadAllQRCodes}
                        variant="outline"
                        className="flex-1 bg-transparent"
                        disabled={bulkItems.filter((item) => item.status === "generated").length === 0}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download All ({bulkItems.filter((item) => item.status === "generated").length})
                      </Button>
                    </div>
                  )}

                  {/* Status Messages */}
                  {error && (
                    <Alert className="border-red-200 bg-red-50">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-700">{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="border-green-200 bg-green-50">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-700">{success}</AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Processed QR Codes</CardTitle>
                  <CardDescription>
                    {bulkItems.length > 0
                      ? `${bulkItems.length} items processed`
                      : "Bulk processed QR codes will appear here"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {bulkItems.length > 0 ? (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {bulkItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{item.label}</p>
                            <p className="text-xs text-gray-500 truncate">{item.url}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge
                                variant={
                                  item.status === "generated"
                                    ? "default"
                                    : item.status === "error"
                                      ? "destructive"
                                      : "secondary"
                                }
                              >
                                {item.status === "generated"
                                  ? "✓ Generated"
                                  : item.status === "error"
                                    ? "✗ Error"
                                    : "⏳ Processing"}
                              </Badge>
                              {item.error && <span className="text-xs text-red-500">{item.error}</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.status === "generated" && (
                              <Button size="sm" variant="outline" onClick={() => downloadBulkQRCode(item)}>
                                <Download className="w-3 h-3" />
                              </Button>
                            )}
                            <Button size="sm" variant="outline" onClick={() => removeBulkItem(item.id)}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                      <List className="w-16 h-16 mb-4" />
                      <p className="text-center">
                        Enter URLs in the bulk processing form to generate multiple QR codes
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Custom Styling Tab */}
          <TabsContent value="styling" className="space-y-6">
            <div className="grid gap-8 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="w-5 h-5" />
                    QR Code Styling
                  </CardTitle>
                  <CardDescription>Customize the appearance of your QR codes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Color Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <Label>Foreground Color</Label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={qrStyle.fgColor}
                          onChange={(e) => setQrStyle((prev) => ({ ...prev, fgColor: e.target.value }))}
                          className="w-12 h-10 rounded border cursor-pointer"
                        />
                        <Input
                          value={qrStyle.fgColor}
                          onChange={(e) => setQrStyle((prev) => ({ ...prev, fgColor: e.target.value }))}
                          placeholder="#000000"
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label>Background Color</Label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={qrStyle.bgColor}
                          onChange={(e) => setQrStyle((prev) => ({ ...prev, bgColor: e.target.value }))}
                          className="w-12 h-10 rounded border cursor-pointer"
                        />
                        <Input
                          value={qrStyle.bgColor}
                          onChange={(e) => setQrStyle((prev) => ({ ...prev, bgColor: e.target.value }))}
                          placeholder="#FFFFFF"
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Size Control */}
                  <div className="space-y-3">
                    <Label>Size: {qrStyle.size}px</Label>
                    <Slider
                      value={[qrStyle.size]}
                      onValueChange={(value) => setQrStyle((prev) => ({ ...prev, size: value[0] }))}
                      max={400}
                      min={100}
                      step={10}
                      className="w-full"
                    />
                  </div>

                  {/* Error Correction Level */}
                  <div className="space-y-3">
                    <Label>Error Correction Level</Label>
                    <Select
                      value={qrStyle.level}
                      onValueChange={(value: "L" | "M" | "Q" | "H") =>
                        setQrStyle((prev) => ({ ...prev, level: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="L">Low (~7% recovery)</SelectItem>
                        <SelectItem value="M">Medium (~15% recovery)</SelectItem>
                        <SelectItem value="Q">Quartile (~25% recovery)</SelectItem>
                        <SelectItem value="H">High (~30% recovery)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500">
                      Higher levels can recover from more damage but create denser QR codes
                    </p>
                  </div>

                  {/* Margin Control */}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="includeMargin"
                      checked={qrStyle.includeMargin}
                      onChange={(e) => setQrStyle((prev) => ({ ...prev, includeMargin: e.target.checked }))}
                      className="rounded"
                    />
                    <Label htmlFor="includeMargin">Include margin around QR code</Label>
                  </div>

                  {/* Preset Buttons */}
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={resetQRStyle} className="flex-1 bg-transparent">
                      <Settings className="w-4 h-4 mr-2" />
                      Reset Default
                    </Button>
                    <Button variant="outline" onClick={applyProfessionalStyle} className="flex-1 bg-transparent">
                      <Palette className="w-4 h-4 mr-2" />
                      Professional
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Style Preview</CardTitle>
                  <CardDescription>See how your custom styling looks</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                  <div className="p-6 bg-white rounded-lg shadow-sm border">
                    <QRCode
                      value={qrValue || "https://example.com/preview"}
                      size={Math.min(qrStyle.size, 300)}
                      level={qrStyle.level}
                      includeMargin={qrStyle.includeMargin}
                      fgColor={qrStyle.fgColor}
                      bgColor={qrStyle.bgColor}
                    />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-sm text-gray-600">
                      {qrValue ? "Your QR code with custom styling" : "Preview with sample data"}
                    </p>
                    <div className="text-xs text-gray-500 space-y-1">
                      <p>Size: {qrStyle.size}px</p>
                      <p>
                        Colors: {qrStyle.fgColor} / {qrStyle.bgColor}
                      </p>
                      <p>Error Correction: {qrStyle.level}</p>
                      <p>Margin: {qrStyle.includeMargin ? "Yes" : "No"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-12 text-center text-black text-sm">
          <p>Advanced QR Code Generator - Create professional QR codes for any purpose</p>
        </div>
      </div>
    </div>
  )
}
