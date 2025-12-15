"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Underline from "@tiptap/extension-underline"
import CharacterCount from "@tiptap/extension-character-count"
import Placeholder from "@tiptap/extension-placeholder"
import { useEffect, useState } from "react"
import { Toolbar } from "./toolbar"
import { ConversationExtension } from "./extensions/conversation-extension"
import { ScreenplayExtensions } from "./extensions/screenplay-extensions"

export type EditorMode = "text" | "conversation" | "screenplay"

export function TextEditor() {
  const [mode, setMode] = useState<EditorMode>("text")
  const [isDark, setIsDark] = useState(false)

  const editor = useEditor({
    immediatelyRender: false, 
    extensions: [
      StarterKit,
      Underline,
      CharacterCount,
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === "paragraph") {
            return "Start writing your story..."
          }
          return ""
        },
      }),
      ConversationExtension,
      ...ScreenplayExtensions,
    ],
    content: "<p></p>",
    editorProps: {
      attributes: {
        class: "prose prose-sm sm:prose lg:prose-lg focus:outline-none max-w-none",
      },
    },
    onUpdate: ({ editor }) => {
      const content = editor.getJSON()
      localStorage.setItem("editor-content", JSON.stringify(content))
      localStorage.setItem("editor-mode", mode)
      console.log("[v0] Auto-saved content")
    },
  })

  // Load saved content
  useEffect(() => {
    const savedContent = localStorage.getItem("editor-content")
    const savedMode = localStorage.getItem("editor-mode") as EditorMode

    if (savedContent && editor) {
      try {
        editor.commands.setContent(JSON.parse(savedContent))
        console.log("[v0] Loaded saved content")
      } catch (e) {
        console.error("Failed to load saved content:", e)
      }
    }

    if (savedMode) {
      setMode(savedMode)
    }
  }, [editor])

  // Handle dark mode
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark")
      localStorage.setItem("theme", "dark")
    } else {
      document.documentElement.classList.remove("dark")
      localStorage.setItem("theme", "light")
    }
  }, [isDark])

  // Load saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme")
    if (savedTheme === "dark") {
      setIsDark(true)
    }
  }, [])

  useEffect(() => {
    if (!editor) return

    if (mode === "conversation") {
      // Check if content is empty or has only paragraphs
      const content = editor.getJSON()
      const hasOnlyParagraphs = content.content?.every((node) => node.type === "paragraph")

      if (!content.content?.some((node) => node.type === "conversationLine") && hasOnlyParagraphs) {
        // Initialize with a conversation line if content is empty/basic
        const hasContent = content.content?.some((node: any) => node.content?.some((child: any) => child.text?.trim()))

        if (!hasContent) {
          editor.commands.setContent({
            type: "doc",
            content: [
              {
                type: "conversationLine",
                attrs: { speaker: "Speaker 1" },
                content: [{ type: "text", text: "" }],
              },
            ],
          })
        }
      }
    } else if (mode === "screenplay") {
      // Check if content is empty or has only paragraphs
      const content = editor.getJSON()
      const hasScreenplayNodes = content.content?.some((node: any) =>
        ["sceneHeading", "character", "dialogue", "action", "parenthetical"].includes(node.type),
      )

      if (!hasScreenplayNodes) {
        const hasContent = content.content?.some((node: any) => node.content?.some((child: any) => child.text?.trim()))

        if (!hasContent) {
          editor.commands.setContent({
            type: "doc",
            content: [
              {
                type: "sceneHeading",
                content: [{ type: "text", text: "INT. " }],
              },
            ],
          })
        }
      }
    }
  }, [mode, editor])

  if (!editor) {
    return null
  }

  const wordCount = editor.storage.characterCount?.words?.() || 0
  const charCount = editor.storage.characterCount?.characters?.() || 0

  return (
    <div
      className={`h-full flex flex-col ${mode === "screenplay" ? "font-mono" : mode === "text" ? "font-serif" : "font-sans"}`}
    >
      <Toolbar editor={editor} mode={mode} setMode={setMode} isDark={isDark} setIsDark={setIsDark} />
      <div
        className={`flex-1 overflow-y-auto ${mode === "screenplay" ? "screenplay-layout" : mode === "conversation" ? "conversation-mode" : "text-mode"}`}
      >
        <EditorContent editor={editor} className="h-full" />
      </div>
      <div className="border-t border-border px-4 py-2 text-xs text-muted-foreground flex items-center justify-between bg-card">
        <span>
          {wordCount} words • {charCount} characters
        </span>
        <span className="text-xs opacity-70">Auto-saved</span>
      </div>
    </div>
  )
}
