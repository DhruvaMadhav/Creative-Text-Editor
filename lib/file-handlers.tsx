import type { Editor } from "@tiptap/react"
import type { EditorMode } from "@/components/editor/text-editor"
import { Document, Paragraph, TextRun, AlignmentType, Packer } from "docx"
import { saveAs } from "file-saver"

// Import file handler
export const handleImport = (editor: Editor) => {
  const input = document.createElement("input")
  input.type = "file"
  input.accept = ".txt,.docx"

  input.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    const fileExtension = file.name.split(".").pop()?.toLowerCase()

    if (fileExtension === "txt") {
      const text = await file.text()
      const paragraphs = text
        .split("\n")
        .map((line) => `<p>${line || "<br>"}</p>`)
        .join("")
      editor.commands.setContent(paragraphs)
    } else if (fileExtension === "docx") {
      // Use mammoth for docx parsing
      const arrayBuffer = await file.arrayBuffer()
      const mammoth = await import("mammoth")
      const result = await mammoth.convertToHtml({ arrayBuffer })
      editor.commands.setContent(result.value)
    }
  }

  input.click()
}

// Export format state
let exportDialogCallback: ((format: string | null) => void) | null = null

export const setExportDialogCallback = (callback: ((format: string | null) => void) | null) => {
  exportDialogCallback = callback
}

// Export file handler
export const handleExport = async (editor: Editor, mode: EditorMode, format?: string) => {
  const content = editor.getJSON()

  // If format not provided, trigger dialog
  if (!format) {
    if (exportDialogCallback) {
      exportDialogCallback(null) // Open dialog
      return
    }
    // Fallback to prompt if dialog not available
    format = window.prompt("Export as (txt or docx):", "txt") || undefined
  }

  if (!format || (format !== "txt" && format !== "docx")) {
    return
  }

  if (format === "txt") {
    exportAsTxt(editor, mode)
  } else if (format === "docx") {
    await exportAsDocx(editor, mode, content)
  }
}

// Export as plain text
const exportAsTxt = (editor: Editor, mode: EditorMode) => {
  const content = editor.getText()
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  const filename = `document-${new Date().toISOString().split("T")[0]}.txt`
  saveAs(blob, filename)
}

// Export as DOCX with formatting
const exportAsDocx = async (editor: Editor, mode: EditorMode, content: any) => {
  const paragraphs: Paragraph[] = []

  // Process content based on mode
  if (mode === "text") {
    // Normal text mode
    content.content?.forEach((node: any) => {
      if (node.type === "paragraph") {
        const textRuns = node.content?.map(
          (textNode: any) =>
            new TextRun({
              text: textNode.text || "",
              bold: textNode.marks?.some((m: any) => m.type === "bold"),
              italics: textNode.marks?.some((m: any) => m.type === "italic"),
              underline: textNode.marks?.some((m: any) => m.type === "underline") ? {} : undefined,
            }),
        ) || [new TextRun({ text: "" })]
        paragraphs.push(new Paragraph({ children: textRuns }))
      } else if (node.type === "heading") {
        const textRuns = node.content?.map(
          (textNode: any) =>
            new TextRun({
              text: textNode.text || "",
              bold: true,
              size: node.attrs?.level === 1 ? 32 : node.attrs?.level === 2 ? 28 : 24,
            }),
        ) || [new TextRun({ text: "" })]
        paragraphs.push(new Paragraph({ children: textRuns, spacing: { before: 240, after: 120 } }))
      }
    })
  } else if (mode === "conversation") {
    // Conversation mode
    content.content?.forEach((node: any) => {
      if (node.type === "conversationLine") {
        const speaker = node.attrs?.speaker || "Speaker"
        const dialogue = node.content?.map((n: any) => n.text).join("") || ""

        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: `${speaker}: `, bold: true }), new TextRun({ text: dialogue })],
            spacing: { after: 100 },
          }),
        )
      } else if (node.type === "paragraph") {
        const textRuns = node.content?.map((textNode: any) => new TextRun({ text: textNode.text || "" })) || [
          new TextRun({ text: "" }),
        ]
        paragraphs.push(new Paragraph({ children: textRuns }))
      }
    })
  } else if (mode === "screenplay") {
    // Screenplay mode with proper formatting
    content.content?.forEach((node: any) => {
      const text = node.content?.map((n: any) => n.text).join("") || ""

      if (node.type === "sceneHeading") {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: text.toUpperCase(), bold: true })],
            spacing: { before: 480, after: 240 },
          }),
        )
      } else if (node.type === "character") {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: text.toUpperCase(), bold: true })],
            alignment: AlignmentType.CENTER,
            spacing: { before: 240, after: 0 },
          }),
        )
      } else if (node.type === "dialogue") {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text })],
            indent: { left: 1440, right: 1440 },
            spacing: { after: 100 },
          }),
        )
      } else if (node.type === "action") {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text })],
            spacing: { after: 240 },
          }),
        )
      } else if (node.type === "parenthetical") {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: `(${text})`, italics: true })],
            indent: { left: 1152 },
            spacing: { after: 0 },
          }),
        )
      } else if (node.type === "paragraph") {
        const textRuns = node.content?.map((textNode: any) => new TextRun({ text: textNode.text || "" })) || [
          new TextRun({ text: "" }),
        ]
        paragraphs.push(new Paragraph({ children: textRuns }))
      }
    })
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: paragraphs,
      },
    ],
  })

  const blob = await Packer.toBlob(doc)
  const filename = `document-${new Date().toISOString().split("T")[0]}.docx`
  saveAs(blob, filename)
}
