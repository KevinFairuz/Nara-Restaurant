"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, Upload, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { getCategoriesArray, type MenuCategory } from "@/lib/constants"

export default function AddMenuPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    ingredients: "",
    photo_url: "",
  })

  const categories = getCategoriesArray()
  const { t } = useTranslation()

  useEffect(() => {
    // Check if user is logged in and has permission
    const userInfo = sessionStorage.getItem("user")
    if (!userInfo) {
      router.push("/login")
      return
    }

    const user = JSON.parse(userInfo)
    if (user.role !== "cook" && user.role !== "admin") {
      router.push("/dashboard")
      return
    }
  }, [router])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file")
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB")
      return
    }

    setUploadingPhoto(true)
    setError("")

    try {
      const uploadFormData = new FormData()
      uploadFormData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      const data = await response.json()

      if (response.ok) {
        setFormData((prev) => ({
          ...prev,
          photo_url: data.photoUrl,
        }))
      } else {
        setError(data.error || "Failed to upload photo")
      }
    } catch (error) {
      console.error("Error uploading photo:", error)
      setError("Failed to upload photo")
    } finally {
      setUploadingPhoto(false)
    }
  }

  const removePhoto = () => {
    setFormData((prev) => ({
      ...prev,
      photo_url: "",
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    // Validation
    if (!formData.name || !formData.price || !formData.category || !formData.stock) {
      setError("Please fill in all required fields")
      setLoading(false)
      return
    }

    if (isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      setError("Please enter a valid price")
      setLoading(false)
      return
    }

    if (isNaN(Number(formData.stock)) || Number(formData.stock) < 0) {
      setError("Please enter a valid stock amount")
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: Number(formData.price),
          category: formData.category,
          stock: Number(formData.stock),
          ingredients: formData.ingredients,
          photo_url: formData.photo_url,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        router.push("/dashboard?tab=menu")
      } else {
        setError(data.error || "Failed to add menu item")
      }
    } catch (error) {
      console.error("Error adding menu item:", error)
      setError("Failed to add menu item")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Button variant="outline" onClick={() => router.push("/dashboard")} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("add_menu_item.back_to_dashboard")}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("add_menu_item.title")}</CardTitle>
            <CardDescription>{t("add_menu_item.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Photo Upload Section */}
              <div className="space-y-2">
                <Label>{t("add_menu_item.menu_photo")}</Label>
                {formData.photo_url ? (
                  <div className="relative">
                    <img
                      src={formData.photo_url || "/placeholder.svg"}
                      alt="Menu preview"
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={removePhoto}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-2">
                      <Label htmlFor="photo-upload" className="cursor-pointer">
                        <span className="text-sm text-blue-600 hover:text-blue-500">
                          {t("add_menu_item.upload_photo")}
                        </span>
                        <Input
                          id="photo-upload"
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          disabled={uploadingPhoto}
                          className="hidden"
                        />
                      </Label>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{t("add_menu_item.photo_types")}</p>
                  </div>
                )}
                {uploadingPhoto && <p className="text-sm text-blue-600">{t("add_menu_item.uploading_photo")}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{t("add_menu_item.menu_name")} *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="e.g., Nasi Goreng Spesial"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">{t("add_menu_item.category")} *</Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("add_menu_item.select_category")} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t("add_menu_item.description")}</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe the menu item..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">{t("add_menu_item.price")} *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleInputChange("price", e.target.value)}
                    placeholder="25000"
                    min="0"
                    step="1000"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stock">{t("add_menu_item.initial_stock")} *</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => handleInputChange("stock", e.target.value)}
                    placeholder="50"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ingredients">{t("add_menu_item.ingredients")}</Label>
                <Textarea
                  id="ingredients"
                  value={formData.ingredients}
                  onChange={(e) => handleInputChange("ingredients", e.target.value)}
                  placeholder="List the main ingredients..."
                  rows={2}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex gap-4">
                <Button type="submit" disabled={loading || uploadingPhoto} className="flex items-center gap-2">
                  <Save className="h-4 w-4" />
                  {loading ? t("add_menu_item.adding") : t("add_menu_item.add_item")}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.push("/dashboard")}>
                  {t("add_menu_item.cancel")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
