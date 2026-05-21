export const realtimeTools = [
  {
    type: "function",
    name: "select_game",
    description: "Select Baloto, MiLoto, or ColorLOTO and open the game panel.",
    parameters: {
      type: "object",
      properties: {
        gameId: { type: "string", enum: ["baloto", "miloto", "colorloto"] },
      },
      required: ["gameId"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "show_rules",
    description: "Show rules for a game.",
    parameters: {
      type: "object",
      properties: {
        gameId: { type: "string", enum: ["baloto", "miloto", "colorloto"] },
      },
      required: ["gameId"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "pick_numbers",
    description: "Set Baloto or MiLoto numbers and optional Baloto Superbalota.",
    parameters: {
      type: "object",
      properties: {
        numbers: { type: "array", items: { type: "number" } },
        superbalota: { type: "number" },
      },
      required: ["numbers"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "set_color_pairs",
    description: "Set ColorLOTO color-number pairs.",
    parameters: {
      type: "object",
      properties: {
        pairs: {
          type: "array",
          items: {
            type: "object",
            properties: {
              color: { type: "string", enum: ["amarillo", "azul", "rojo", "verde", "blanco", "negro"] },
              number: { type: "number" },
            },
            required: ["color", "number"],
            additionalProperties: false,
          },
        },
      },
      required: ["pairs"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "quick_pick",
    description: "Create a valid quick pick for the active or requested game.",
    parameters: {
      type: "object",
      properties: {
        gameId: { type: "string", enum: ["baloto", "miloto", "colorloto"] },
      },
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "toggle_revancha",
    description: "Turn Revancha on or off for the current Baloto line.",
    parameters: {
      type: "object",
      properties: {
        enabled: { type: "boolean" },
      },
      required: ["enabled"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "add_entry",
    description: "Add the completed current selection to the entry list.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "review_entry",
    description: "Open the entry review screen.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "open_checkout",
    description: "Open checkout after at least one entry is ready.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "select_payment_method",
    description: "Select a checkout payment method by voice. Supports card, Nequi, Daviplata, PSE, and Baloto wallet.",
    parameters: {
      type: "object",
      properties: {
        method: { type: "string", enum: ["card", "saved-card", "nequi", "daviplata", "pse", "wallet"] },
      },
      required: ["method"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "confirm_checkout",
    description: "Continue or confirm the current checkout step. This chooses payment when needed and starts verification after payment selection.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "go_back",
    description: "Move back one journey step.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "cancel_checkout",
    description: "Cancel or pause checkout and return to entry review.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "remove_entry",
    description: "Remove an entry, defaulting to the latest entry.",
    parameters: {
      type: "object",
      properties: {
        entryIndex: { type: "number", description: "Optional one-based entry number to remove." },
      },
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "choose_manual_pick",
    description: "Tell the app the customer wants to select numbers by voice or with guided manual picking.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "voice_help",
    description: "Return stage-specific examples when the customer asks what they can say.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "start_over",
    description: "Clear the current selection and return to the lobby.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
] as const;
