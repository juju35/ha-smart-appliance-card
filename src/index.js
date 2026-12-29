// Entry point: the card's modules in their original order. scripts/bundle.mjs concatenates them in this order into the
// single classic script the card ships as.
import "./card-picker.js";
import "./i18n/hci18n.js";
import "./i18n-helpers.js";
import "./appliance-profiles.js";
import "./coffee.js";
import "./room-furniture.js";
import "./room-scene.js";
import "./illustrated-header.js";
import "./base-card.js";
import "./shadow-dom-patching.js";
import "./mini-cards.js";
import "./overview-base.js";
import "./overview-editor.js";
import "./overview-card.js";
import "./smart-appliance-card-2.js";
