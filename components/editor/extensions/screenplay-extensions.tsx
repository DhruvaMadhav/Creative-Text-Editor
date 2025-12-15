import { Node, mergeAttributes } from "@tiptap/core"

const SceneHeading = Node.create({
  name: "sceneHeading",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-type="scene-heading"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "scene-heading",
        class: "scene-heading font-bold uppercase mb-4 text-foreground",
      }),
      0,
    ]
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-s": () => {
        return this.editor.commands.setNode(this.name)
      },
      Enter: () => {
        if (this.editor.isActive(this.name)) {
          return this.editor
            .chain()
            .command(({ tr, state }) => {
              const { $from } = state.selection
              const pos = $from.after()

              tr.insert(pos, state.schema.nodes.action.create(null, [state.schema.text("")]))
              tr.setSelection(state.selection.constructor.near(tr.doc.resolve(pos + 1)))

              return true
            })
            .run()
        }
        return false
      },
      Tab: () => {
        if (this.editor.isActive(this.name)) {
          return this.editor.commands.setNode("action")
        }
        return false
      },
    }
  },
})

const Character = Node.create({
  name: "character",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-type="character"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "character",
        class: "character text-center font-bold uppercase mb-2 mt-4 text-foreground",
      }),
      0,
    ]
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-n": () => {
        return this.editor.commands.setNode(this.name)
      },
      Enter: () => {
        if (this.editor.isActive(this.name)) {
          return this.editor
            .chain()
            .command(({ tr, state }) => {
              const { $from } = state.selection
              const pos = $from.after()

              tr.insert(pos, state.schema.nodes.dialogue.create(null, [state.schema.text("")]))
              tr.setSelection(state.selection.constructor.near(tr.doc.resolve(pos + 1)))

              return true
            })
            .run()
        }
        return false
      },
      Tab: () => {
        if (this.editor.isActive(this.name)) {
          return this.editor.commands.setNode("dialogue")
        }
        return false
      },
    }
  },
})

const Dialogue = Node.create({
  name: "dialogue",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-type="dialogue"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "dialogue",
        class: "dialogue ml-24 mr-24 mb-2 text-foreground",
      }),
      0,
    ]
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-d": () => {
        return this.editor.commands.setNode(this.name)
      },
      Tab: () => {
        if (this.editor.isActive(this.name)) {
          return this.editor.commands.setNode("parenthetical")
        }
        return false
      },
    }
  },
})

const Action = Node.create({
  name: "action",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-type="action"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "action",
        class: "action mb-4 text-foreground",
      }),
      0,
    ]
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-a": () => {
        return this.editor.commands.setNode(this.name)
      },
      Tab: () => {
        if (this.editor.isActive(this.name)) {
          return this.editor.commands.setNode("character")
        }
        return false
      },
    }
  },
})

const Parenthetical = Node.create({
  name: "parenthetical",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-type="parenthetical"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "parenthetical",
        class: "parenthetical text-center italic mb-2 ml-16 mr-16 text-muted-foreground",
      }),
      0,
    ]
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-p": () => {
        return this.editor.commands.setNode(this.name)
      },
      Tab: () => {
        if (this.editor.isActive(this.name)) {
          return this.editor.commands.setNode("action")
        }
        return false
      },
    }
  },
})

export const ScreenplayExtensions = [SceneHeading, Character, Dialogue, Action, Parenthetical]
