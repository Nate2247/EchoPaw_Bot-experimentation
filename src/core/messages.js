import { create } from "node:domain";

export const messages = {
    // Basic Messages
    echoHi: (name) => `*“Oh! Hello there, ${name}!”*`,
    echoPing: (interaction) => `*Meow! Oh wait—Ping! It took me ${Date.now() - interaction.createdTimestamp} ms.*`, 
    versCheck: `“0.04”`,
    //Global Messages
    errorGeneric: `*"Oh dear, something went wrong..."*`, 
    whatAreYouEvenDoing: `*"I'm not quite sure what you even did... please let my creator know how you got this error!"*`,
    invalidPerms: `*"Excuse me, but I'm afraid only a leader can do such things."*`,
    textInputTooLong: (maxLength) => `*"Oh my, that's a bit too long! Could you please keep it under ${maxLength} characters?"*`,
    deferMessage: `*“Hmmm... this might take me a little while. Please be patient!”*`,
    invalidSubcommand: "*That's not a valid option, silly!*",

    // Den specific Messages
    setnewDen: (denName) => `🌿 EchoPaw twitches her whiskers with a smile. *“<#${denName}> makes a lovely den! I'll speak here from now on.”*`,
    denExists: `🌿 EchoPaw looks around the den and chirps, *“I've already made a nest here!”*`,
    notADen: `❌ EchoPaw looks confused. *“This place isn't one of my dens yet.”*`,
    removeDen: (denName) => `🍂 EchoPaw dips her head respectfully. “I understand to be silent in <#${denName}> from now on.”`,
    noDens: `❌ EchoPaw sighs softly. *“I don't have any dens in this territory yet.”*`,
    listOneDen: `*"Look at this! I've made a den here."*`,
    listManyDens: `*"Look at these! I've made some dens here"*`,
    denNotSet: `❌ EchoPaw is shy… no den has been set yet. Use /set-echopaws-den first.`,
    denRestricted: `❌ EchoPaw tilts her head. *“I can only speak in my dens.”*`,

    // Clan Specific Messages
    createClanNoName: `*"Well, you do have to call your clan something at least."*`, 
    maxClansReached: `*"We're at risk of overpopulating the area if you add any more clans."*`, 
    clanNameAlreadyExists: (clanName) => `*"I mean, I can't just let you steal **${clanName}'s** name."*`,
    clanFounded: (clanName) => `🌿 EchoPaw's eyes sparkle with excitement. *“The clan **${clanName}** has been founded! May it thrive and prosper under your guidance.”*`,
    deleteClanNoName: `*"You need to tell me which clan to remove!"*`, 
    deleteClanNotFound: (clanName) => `*"I'm afraid that **${clanName}** doesn't exist or is a global clan that can't be deleted."*`,
    rejectClanDeleteStillCats: (clanName) => `*"I can't disband **${clanName}** while there are still cats loyal to it."*`,
    clanDeleted: (clanName) => `🍂 EchoPaw lowers her head respectfully. *“The clan **${clanName}** has been disbanded. May its members find new paths.”*`,
    noClans: `*"I'm afraid I don't quite see any yet, but you can always found one!"*`,
    clanListHeader: `*"The grand clans of this territory: "*`,
    updateClanMissingValues: `*"I need both the old name and the new name to make a change."*`,
    updateClanNotFound: (clanName) => `*"I'm afraid that **${clanName}** doesn't exist or is a global clan that can't be renamed."*`,
    updateClanGlobalNotAllowed: (clanName) => `*"I can't rename a clan to **${clanName}**, since that's a global clan."*`,
    updateClanSuccess: (oldName, newName) => `*The clan **${oldName}** has been renamed to **${newName}**!*`,

    //Server Settings Messages
    displayGlobalClansSetting: (currentSetting) => `*"The default clans are currently ${currentSetting} on this server."*`,
    GlobalClansRedundant: `*"The default clans are already set that way!"*`,
    GlobalClansOn: `*“The default clans will now be visible to all cats in this territory!”*`,
    GlobalClansOff: `*“The default clans will no longer be visible to cats in this territory.”*`,

};
