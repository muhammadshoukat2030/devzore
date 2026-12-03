import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";

import { getLinkAttributes, normalizeHref } from "./editorUtils";

// ======================================================
// SMART LINK
// ======================================================
//
// - devzore.com / relative links are stored as "/path"
//   with no target and no rel (internal links must stay
//   followable).
// - external http(s) links get target="_blank"
//   rel="noopener noreferrer".
//
// target/rel are never stored on the mark; they are
// derived from the href at render time, so legacy
// rel="nofollow" values are dropped automatically.
// ======================================================

export const SmartLink = Link.extend({
  addAttributes() {
    const parentAttributes = this.parent?.() || {};

    return {
      ...parentAttributes,

      href: {
        default: null,
        parseHTML: (element) => normalizeHref(element.getAttribute("href") || "") || null,
      },

      target: {
        default: null,
        parseHTML: () => null,
        renderHTML: () => ({}),
      },

      rel: {
        default: null,
        parseHTML: () => null,
        renderHTML: () => ({}),
      },
    };
  },

  renderHTML({ HTMLAttributes }) {
    const { href, target, rel } = getLinkAttributes(HTMLAttributes.href || "");

    const attributes = { ...HTMLAttributes, href };

    delete attributes.target;
    delete attributes.rel;

    if (target) {
      attributes.target = target;
    }

    if (rel) {
      attributes.rel = rel;
    }

    return this.parent?.({ HTMLAttributes: attributes }) || ["a", attributes, 0];
  },
}).configure({
  openOnClick: false,
  autolink: true,
  linkOnPaste: true,
  defaultProtocol: "https",
  HTMLAttributes: {
    rel: null,
    target: null,
    class: null,
  },
});

// ======================================================
// MEDIA IMAGE
// ======================================================
//
// <img src alt width height data-media-id loading="lazy" decoding="async">
// ======================================================

export const MediaImage = Image.extend({
  addAttributes() {
    return {
      ...(this.parent?.() || {}),

      mediaId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-media-id") || null,
        renderHTML: (attributes) =>
          attributes.mediaId ? { "data-media-id": attributes.mediaId } : {},
      },

      loading: {
        default: "lazy",
        parseHTML: (element) => element.getAttribute("loading") || "lazy",
        renderHTML: (attributes) => ({ loading: attributes.loading || "lazy" }),
      },

      decoding: {
        default: "async",
        parseHTML: (element) => element.getAttribute("decoding") || "async",
        renderHTML: (attributes) => ({ decoding: attributes.decoding || "async" }),
      },
    };
  },
}).configure({
  inline: false,
  allowBase64: false,
});
