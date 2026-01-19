'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Import, Plus, FileText, Trash2, Calendar } from "lucide-react";
import { importBaseResume, createInstance, removeInstance } from "@/app/actions";
import { ResumeInstance } from '@/types/resume';
import { formatDistanceToNow } from 'date-fns';

interface DashboardClientProps {
  instances: ResumeInstance[];
}

export function DashboardClient({ instances }: DashboardClientProps) {
  const router = useRouter();
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [latexContent, setLatexContent] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleImport() {
    setLoading(true);
    await importBaseResume(latexContent);
    setLoading(false);
    setIsImportOpen(false);
    setLatexContent('');
  }

  async function handleCreate() {
    setLoading(true);
    const newInstance = await createInstance(companyName, jobTitle);
    setLoading(false);
    setIsCreateOpen(false);
    router.push(`/editor/${newInstance.id}`);
  }

  async function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this resume?')) {
        await removeInstance(id);
    }
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resume Builder</h1>
          <p className="text-muted-foreground mt-1">Manage your job-specific resume variants.</p>
        </div>
        <div className="flex gap-2">
            <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Import className="mr-2 h-4 w-4" />
                Import Base LaTeX
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>Import Base Resume</DialogTitle>
                <DialogDescription>
                  Paste your full LaTeX resume here. The system will parse it into blocks.
                </DialogDescription>
              </DialogHeader>
              <Textarea 
                value={latexContent} 
                onChange={(e) => setLatexContent(e.target.value)} 
                className="flex-1 min-h-[400px] font-mono text-sm"
                placeholder="\documentclass{article}..."
              />
              <DialogFooter>
                <Button onClick={handleImport} disabled={loading || !latexContent}>
                  {loading ? 'Importing...' : 'Parse & Save'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Resume
              </Button>
            </DialogTrigger>
             <DialogContent>
              <DialogHeader>
                <DialogTitle>New Job Application</DialogTitle>
                <DialogDescription>
                  Enter the details for this specific application.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="company" className="text-right">Company</Label>
                  <Input id="company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="role" className="text-right">Job Title</Label>
                  <Input id="role" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="col-span-3" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={loading || !companyName || !jobTitle}>
                  {loading ? 'Creating...' : 'Create Resume'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {instances.map((instance) => (
          <Card 
            key={instance.id} 
            className="cursor-pointer hover:border-sidebar-primary/50 transition-colors group"
            onClick={() => router.push(`/editor/${instance.id}`)}
          >
            <CardHeader>
              <CardTitle className="flex justify-between items-start">
                <span>{instance.companyName}</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={(e) => handleDelete(e, instance.id)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </span>
              </CardTitle>
              <CardDescription>{instance.jobTitle}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center text-sm text-muted-foreground">
                <FileText className="mr-2 h-4 w-4" />
                Resume Variant
              </div>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground flex items-center">
                <Calendar className="mr-2 h-3 w-3" />
                Updated {formatDistanceToNow(new Date(instance.updatedAt))} ago
            </CardFooter>
          </Card>
        ))}
        
        {instances.length === 0 && (
            <div className="col-span-full text-center py-20 border-2 border-dashed rounded-lg text-muted-foreground">
                No resumes created yet. Import a base resume and start building!
            </div>
        )}
      </div>
    </div>
  );
}
