export type Tactic = 'authority' | 'fear' | 'urgency' | 'isolation' | 'trust' | 'greed' | 'pity' | 'confusion' | 'sunk'

export interface Line {
  text: string
  tactic?: Tactic
  /** Narration, such as "One week later", rather than something the caller said. */
  aside?: boolean
}

export interface Choice {
  say: string
  /** An action ("Hang up and call the bank") rather than something said aloud. */
  act?: boolean
  next: string
  /** Set when picking this means the tactic worked. */
  fell?: Tactic
  /** What the caller now has because of this choice. */
  gives?: string
  /** Why this was a strong reply. */
  good?: string
}

export interface CallNode {
  lines: Line[]
  /** Said if the person hesitates. Real callers of this kind fill silence. */
  nudge?: Line
  choices?: Choice[]
  /** The loss has already happened here, so leaving now limits it but does not undo it. */
  sunk?: boolean
  end?: 'safe' | 'lost' | 'genuine'
}

export interface Scenario {
  id: string
  caller: string
  detail: string
  day: 'Today' | 'Yesterday' | 'Earlier this week'
  when: string
  channel: 'call' | 'chat'
  /** The sender is someone in your contacts. */
  known?: boolean
  genuine: boolean
  /** The detail that settles what this call was. */
  tell: string
  /** The safe way to check this one, without using anything the caller supplied. */
  check: string
  /** One sentence to say out loud next time. */
  script: string
  nodes: Record<string, CallNode>
}
