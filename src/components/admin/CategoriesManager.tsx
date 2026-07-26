"use client";
import { useState } from "react";
import { createCategory, updateCategory, deleteCategory } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Pencil, Trash2, Plus } from "lucide-react";

export function CategoriesManager({ initialCategories }: { initialCategories: any[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", nameBn: "", slug: "", icon: "", sortOrder: 0 });

  const resetForm = () => {
    setFormData({ name: "", nameBn: "", slug: "", icon: "", sortOrder: 0 });
    setEditingId(null);
  };

  const handleEdit = (cat: any) => {
    setFormData({
      name: cat.name,
      nameBn: cat.nameBn,
      slug: cat.slug,
      icon: cat.icon || "",
      sortOrder: cat.sortOrder
    });
    setEditingId(cat.id);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      const res = await deleteCategory(id);
      if (res.error) toast.error(res.error);
      else {
        toast.success("Category deleted");
        setCategories(categories.filter(c => c.id !== id));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingId) {
        const res = await updateCategory(editingId, { ...formData, sortOrder: Number(formData.sortOrder) });
        if (res.error) throw new Error(res.error);
        setCategories(categories.map(c => c.id === editingId ? { ...c, ...formData, sortOrder: Number(formData.sortOrder) } : c));
        toast.success("Category updated");
      } else {
        const res = await createCategory({ ...formData, sortOrder: Number(formData.sortOrder) });
        if (res.error) throw new Error(res.error);
        toast.success("Category created. Refresh to see.");
        setTimeout(() => window.location.reload(), 1000);
      }
      resetForm();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-1 space-y-4">
        <div className="border rounded-xl bg-card p-6">
          <h2 className="text-xl font-bold mb-4">{editingId ? "Edit Category" : "Add New Category"}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Name (EN)</label>
              <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div>
              <label className="text-sm font-medium">Name (BN)</label>
              <Input required value={formData.nameBn} onChange={e => setFormData({...formData, nameBn: e.target.value})} />
            </div>
            <div>
              <label className="text-sm font-medium">Slug</label>
              <Input required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} disabled={!!editingId} />
            </div>
            <div>
              <label className="text-sm font-medium">Icon (Emoji or SVG text)</label>
              <Input value={formData.icon} onChange={e => setFormData({...formData, icon: e.target.value})} />
            </div>
            <div>
              <label className="text-sm font-medium">Sort Order</label>
              <Input type="number" required value={formData.sortOrder} onChange={e => setFormData({...formData, sortOrder: parseInt(e.target.value) || 0})} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {editingId ? "Update" : "Create"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              )}
            </div>
          </form>
        </div>
      </div>
      
      <div className="md:col-span-2">
        <div className="border rounded-xl bg-card overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="px-4 py-3 font-medium">Icon</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Sort Order</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 text-2xl">{cat.icon}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{cat.name}</div>
                    <div className="text-xs text-muted-foreground">{cat.nameBn}</div>
                  </td>
                  <td className="px-4 py-3">{cat.slug}</td>
                  <td className="px-4 py-3">{cat.sortOrder}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)} title="Edit">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)} title="Delete" className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-muted-foreground">No categories found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
