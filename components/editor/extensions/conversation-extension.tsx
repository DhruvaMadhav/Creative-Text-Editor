"use client"

import { Node, mergeAttributes } from "@tiptap/core"
import {
  ReactNodeViewRenderer,
  NodeViewWrapper,
  NodeViewContent,
} from "@tiptap/react"
import { useEffect, useRef, useState } from "react"

const ConversationLineComponent = ({ node, updateAttributes, editor, getPos }: any) => {
  const [editing, setEditing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [editing])

  const insertNewLine = () => {
    const pos = getPos()
    if (pos == null) return

    editor
      .chain()
      .focus()
      .insertContentAt(pos + node.nodeSize, {
        type: "conversationLine",
        attrs: { speaker: "Speaker" },
        content: [{ type: "text", text: "" }],
      })
      .run()
  }

  return (
    <NodeViewWrapper className="conversation-line flex gap-2 items-start mb-2">
      {editing ? (
        <input
          ref={inputRef}
          value={node.attrs.speaker}
          onChange={(e) => updateAttributes({ speaker: e.target.value })}
          onBlur={() => setEditing(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Tab") {
              e.preventDefault()
              setEditing(false)
            }
          }}
          className="font-bold min-w-[90px] bg-transparent border-b outline-none"
        />
      ) : (
        <span
          onClick={() => setEditing(true)}
          className="font-bold cursor-pointer select-none min-w-[90px]"
        >
          {node.attrs.speaker}
        </span>
      )}

      <span className="opacity-60">:</span>

      <NodeViewContent
        className="flex-1 outline-none"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            insertNewLine()
          }

          if (e.key === "Tab") {
            e.preventDefault()
            setEditing(true)
          }
        }}
      />
    </NodeViewWrapper>
  )
}

export const ConversationExtension = Node.create({
  name: "conversationLine",
  group: "block",
  content: "inline*",
  isolating: true,
  defining: true,

  addAttributes() {
    return {
      speaker: {
        default: "Speaker",
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="conversation-line"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "conversation-line",
      }),
      0,
    ]
  },

  addNodeView() {
    return ReactNodeViewRenderer(ConversationLineComponent)
  },

  addKeyboardShortcuts() {
    return {
      Enter: () => {
        const { state } = this.editor
        const { $from } = state.selection

        if ($from.parent.type.name !== this.name) return false

        this.editor
          .chain()
          .insertContent({
            type: this.name,
            attrs: { speaker: "Speaker" },
            content: [{ type: "text", text: "" }],
          })
          .run()

        return true
      },
    }
  },
})
