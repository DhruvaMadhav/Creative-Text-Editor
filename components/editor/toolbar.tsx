"use client"

import type { Editor } from "@tiptap/react"
import {
  Bold,
  Italic,
  UnderlineIcon,
  Download,
  Upload,
  Moon,
  Sun,
  Type,
  MessageSquare,
  Film,
  Plus,
  Heading,
  User,
  MessageCircle,
  Play,
  FileText,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { EditorMode } from "./text-editor"
import { handleImport, handleExport, setExportDialogCallback } from "@/lib/file-handlers"
import { useState, useEffect } from "react"

interface ToolbarProps {
  editor: Editor
  mode: EditorMode
  setMode: (mode: EditorMode) => void
  isDark: boolean
  setIsDark: (isDark: boolean) => void
}

export function Toolbar({ editor, mode, setMode, isDark, setIsDark }: ToolbarProps) {
  const [exportDialogOpen, setExportDialogOpen] = useState(false)

  useEffect(() => {
    setExportDialogCallback((format: string | null) => {
      if (format === null) {
        setExportDialogOpen(true)
      }
    })
    return () => setExportDialogCallback(null)
  }, [])

  const handleModeChange = (newMode: EditorMode) => {
    setMode(newMode)
    localStorage.setItem("editor-mode", newMode)
  }

  const handleAddConversationLine = () => {
    editor
      .chain()
      .focus()
      .insertContent({
        type: "conversationLine",
        attrs: { speaker: "Speaker" },
        content: [{ type: "text", text: "" }],
      })
      .run()
  }

  const handleExportFormat = async (format: string) => {
    setExportDialogOpen(false)
    await handleExport(editor, mode, format)
  }

  return (
    <>
      <div className="border-b border-border bg-card">
        <div className="flex items-center gap-2 p-2 flex-wrap">
          {/* Mode Selector */}
          <Select value={mode} onValueChange={(value) => handleModeChange(value as EditorMode)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">
                <div className="flex items-center gap-2">
                  <Type className="w-4 h-4" />
                  <span>Normal Text</span>
                </div>
              </SelectItem>
              <SelectItem value="conversation">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>Conversation</span>
                </div>
              </SelectItem>
              <SelectItem value="screenplay">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4" />
                  <span>Screenplay</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          <Separator orientation="vertical" className="h-8" />

          {mode === "text" && (
            <>
              <Button
                variant={editor.isActive("bold") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => editor.chain().focus().toggleBold().run()}
              >
                <Bold className="w-4 h-4" />
              </Button>
              <Button
                variant={editor.isActive("italic") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => editor.chain().focus().toggleItalic().run()}
              >
                <Italic className="w-4 h-4" />
              </Button>
              <Button
                variant={editor.isActive("underline") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
              >
                <UnderlineIcon className="w-4 h-4" />
              </Button>

              <Separator orientation="vertical" className="h-8" />
            </>
          )}

          {mode === "conversation" && (
            <>
              <Button variant="ghost" size="sm" onClick={handleAddConversationLine}>
                <Plus className="w-4 h-4 mr-2" />
                Add Line
              </Button>

              <Separator orientation="vertical" className="h-8" />
            </>
          )}

          {mode === "screenplay" && (
            <>
              <Button
                variant={editor.isActive("sceneHeading") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => editor.commands.setNode("sceneHeading")}
                title="Scene Heading (Cmd+Shift+S)"
              >
                <Heading className="w-4 h-4" />
              </Button>
              <Button
                variant={editor.isActive("character") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => editor.commands.setNode("character")}
                title="Character (Cmd+Shift+N)"
              >
                <User className="w-4 h-4" />
              </Button>
              <Button
                variant={editor.isActive("dialogue") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => editor.commands.setNode("dialogue")}
                title="Dialogue (Cmd+Shift+D)"
              >
                <MessageCircle className="w-4 h-4" />
              </Button>
              <Button
                variant={editor.isActive("action") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => editor.commands.setNode("action")}
                title="Action (Cmd+Shift+A)"
              >
                <Play className="w-4 h-4" />
              </Button>
              <Button
                variant={editor.isActive("parenthetical") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => editor.commands.setNode("parenthetical")}
                title="Parenthetical (Cmd+Shift+P)"
              >
                <FileText className="w-4 h-4" />
              </Button>

              <Separator orientation="vertical" className="h-8" />
            </>
          )}

          {/* Import/Export */}
          <Button variant="ghost" size="sm" onClick={() => handleImport(editor)}>
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleExport(editor, mode)}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>

          <Separator orientation="vertical" className="h-8" />

          {/* Dark Mode Toggle */}
          <Button variant="ghost" size="sm" onClick={() => setIsDark(!isDark)}>
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Export Dialog */}
      <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export Document</DialogTitle>
            <DialogDescription>Choose the format for your export</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Button variant="outline" onClick={() => handleExportFormat("txt")} className="justify-start">
              <FileText className="w-4 h-4 mr-2" />
              Plain Text (.txt)
            </Button>
            <Button variant="outline" onClick={() => handleExportFormat("docx")} className="justify-start">
              <FileText className="w-4 h-4 mr-2" />
              Word Document (.docx)
            </Button>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setExportDialogOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
