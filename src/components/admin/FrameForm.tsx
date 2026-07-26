"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createFrame, updateFrame } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import Image from "next/image";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export function FrameForm({ categories, initialData }: { categories: Category[], initialData?: any }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(initialData?.versions?.[0]?.imageUrl || "");

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    titleBn: initialData?.titleBn || "",
    slug: initialData?.slug || "",
    description: initialData?.description || "",
    descriptionBn: initialData?.descriptionBn || "",
    categoryId: initialData?.categoryId || (categories[0]?.id || ""),
    tags: initialData?.tags || "",
    isPinned: initialData?.isPinned || false,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      let imageUrl = preview;
      
      // Upload image if a new file is selected
      if (file) {
        const data = new FormData();
        data.append("file", file);
        
        const uploadRes = await fetch("/api/admin/upload", {
          method: "POST",
          body: data,
        });
        
        const uploadData = await uploadRes.json();
        if (!uploadData.success) throw new Error(uploadData.error || "Upload failed");
        imageUrl = uploadData.url;
      }
      
      if (!imageUrl && !initialData) {
        throw new Error("Image is required");
      }
      
      // Save frame data
      let res;
      if (initialData) {
        res = await updateFrame(initialData.id, formData, file ? imageUrl : undefined);
      } else {
        res = await createFrame(formData, imageUrl);
      }
      
      if (res.error) throw new Error(res.error);
      
      toast.success(initialData ? "Frame updated successfully" : "Frame created successfully");
      router.push("/admin/frames");
      router.refresh();
      
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Title (EN)</label>
          <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Title (BN)</label>
          <Input required value={formData.titleBn} onChange={e => setFormData({...formData, titleBn: e.target.value})} />
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm font-medium">Slug</label>
        <Input required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} placeholder="e.g. happy-new-year" />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Description (EN)</label>
          <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Description (BN)</label>
          <Textarea value={formData.descriptionBn} onChange={e => setFormData({...formData, descriptionBn: e.target.value})} />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Category</label>
          <select 
            required 
            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
            value={formData.categoryId} 
            onChange={e => setFormData({...formData, categoryId: e.target.value})}
          >
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Tags (Comma separated)</label>
          <Input value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} />
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm font-medium">Frame Image</label>
        <Input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} required={!initialData} />
        {preview && (
          <div className="mt-4 border rounded-xl p-4 bg-muted/20 w-max">
            <Image src={preview} alt="Preview" width={300} height={300} className="object-contain max-h-[300px]" />
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-2">
        <input type="checkbox" id="isPinned" checked={formData.isPinned} onChange={e => setFormData({...formData, isPinned: e.target.checked})} />
        <label htmlFor="isPinned" className="text-sm font-medium">Pin this frame to top</label>
      </div>
      
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Saving..." : (initialData ? "Update Frame" : "Create Frame")}
      </Button>
    </form>
  );
}
