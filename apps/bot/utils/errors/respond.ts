import { Interaction, MessageFlags } from 'discord.js';
import { reportError } from './report';
import { TflError } from '../tfl/client';

const GENERIC_MESSAGE = 'Something went wrong while running this command. The error has been reported.';

function nameOf(interaction: Interaction): string {
  if (interaction.isChatInputCommand()) {
    return ['/' + interaction.commandName, interaction.options.getSubcommand(false)].filter(Boolean).join(' ');
  }
  if (interaction.isAutocomplete()) return `autocomplete for /${interaction.commandName}`;
  if (interaction.isMessageComponent()) return `component ${interaction.customId}`;
  return 'interaction';
}

/** Report an error, then tell the user about it whatever state the interaction is in. Never throws. */
export async function handleInteractionError(interaction: Interaction, error: unknown): Promise<void> {
  let label = 'interaction';
  try { label = nameOf(interaction); } catch { /* keep the default */ }
  void reportError(error, `Error in ${label}`);

  try {
    if (interaction.isAutocomplete()) {
      if (!interaction.responded) await interaction.respond([]);
      return;
    }
    if (!interaction.isRepliable()) return;

    const content = error instanceof TflError ? error.userMessage : GENERIC_MESSAGE;
    const alreadyShowingSomething = interaction.replied || (interaction.isMessageComponent() && interaction.deferred);

    if (alreadyShowingSomething) {
      // don't overwrite a working message (e.g. the status panel) with an error
      await interaction.followUp({ content, flags: [MessageFlags.Ephemeral] });
    } else if (interaction.deferred) {
      await interaction.editReply({ content });
    } else {
      await interaction.reply({ content, flags: [MessageFlags.Ephemeral] });
    }
  } catch (replyError) {
    // usually means the interaction expired, so there's nobody left to tell
    void reportError(replyError, `Could not show an error to the user (${label})`);
  }
}
