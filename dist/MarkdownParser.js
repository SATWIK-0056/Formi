"use strict";
const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;
let currentContainer = null;
// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer');
    // this randomly split the markdown into tokens between 2 and 20 characters long
    // simulates the behavior of an ml model thats giving you weirdly chunked tokens
    const tokens = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }
    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        }
        else {
            clearInterval(toCancel);
        }
    }, 20);
}
/*
Please edit the addToken method to support at least inline codeblocks and codeblocks. Feel free to add any other methods you need.
This starter code does token streaming with no styling right now. Your job is to write the parsing logic to make the styling work.

Note: don't be afraid of using globals for state. For this challenge, speed is preferred over cleanliness.
 */
var ParserMode;
(function (ParserMode) {
    ParserMode[ParserMode["TEXT"] = 0] = "TEXT";
    ParserMode[ParserMode["INLINE"] = 1] = "INLINE";
    ParserMode[ParserMode["BLOCK"] = 2] = "BLOCK";
    ParserMode[ParserMode["HEADING"] = 3] = "HEADING";
    ParserMode[ParserMode["ITALIC"] = 4] = "ITALIC";
    ParserMode[ParserMode["BOLD"] = 5] = "BOLD";
})(ParserMode || (ParserMode = {}));
let mode = ParserMode.TEXT;
let consecutiveBackticks = 0;
let consecutiveAsterisks = 0;
let openerAsterisks = 0; // Tracks if we are in 1 (*) or 2 (**) mode
let justOpened = false; // Tracks if we are currently in the opening sequence of *
let isStartOfLine = true;
let currentSpan = null;
// Styles
const CODE_FONT = 'monospace';
const INLINE_BG = '#eee';
const BLOCK_BG = '#333';
const BLOCK_COLOR = '#fff';
const HEADING_FONT_SIZE = '1.5em';
const HEADING_WEIGHT = 'bold';
function createSpan(mode) {
    const span = document.createElement('span');
    if (mode === ParserMode.INLINE) {
        span.style.fontFamily = CODE_FONT;
        span.style.backgroundColor = INLINE_BG;
        span.style.padding = '2px 4px';
        span.style.borderRadius = '4px';
    }
    else if (mode === ParserMode.BLOCK) {
        span.style.display = 'block';
        span.style.fontFamily = CODE_FONT;
        span.style.backgroundColor = BLOCK_BG;
        span.style.color = BLOCK_COLOR;
        span.style.padding = '10px';
        span.style.borderRadius = '4px';
        span.style.whiteSpace = 'pre-wrap';
        span.style.marginBottom = '10px';
    }
    else if (mode === ParserMode.HEADING) {
        span.style.display = 'block'; // Headings are blocks
        span.style.fontSize = HEADING_FONT_SIZE;
        span.style.fontWeight = HEADING_WEIGHT;
        span.style.marginTop = '1em';
        span.style.marginBottom = '0.5em';
    }
    else if (mode === ParserMode.ITALIC) {
        span.style.fontStyle = 'italic';
    }
    else if (mode === ParserMode.BOLD) {
        span.style.fontWeight = 'bold';
    }
    // TEXT mode creates a clean span without extra styles
    return span;
}
function ensureCurrentSpan() {
    if (!currentSpan) {
        currentSpan = createSpan(mode);
        if (currentContainer) {
            currentContainer.appendChild(currentSpan);
        }
    }
}
function switchMode(newMode) {
    mode = newMode;
    // Keep reference to old text if needed, but for simplicity we just start a new span
    currentSpan = createSpan(mode);
    if (currentContainer) {
        currentContainer.appendChild(currentSpan);
    }
}
function addToken(token) {
    if (!currentContainer)
        return;
    for (let i = 0; i < token.length; i++) {
        const char = token[i];
        // --- PRE-PROCESSING ---
        // Handle Backticks for Code
        if (char === '`') {
            consecutiveBackticks++;
            // Handle transitions based on backtick count
            if (mode === ParserMode.TEXT) {
                if (consecutiveBackticks === 1) {
                    switchMode(ParserMode.INLINE);
                }
            }
            else if (mode === ParserMode.INLINE) {
                if (consecutiveBackticks === 3) {
                    // Upgrade to block code
                    if (currentSpan) {
                        currentSpan.style.display = 'block';
                        currentSpan.style.backgroundColor = BLOCK_BG;
                        currentSpan.style.color = BLOCK_COLOR;
                        currentSpan.style.padding = '10px';
                        currentSpan.style.whiteSpace = 'pre-wrap';
                        currentSpan.style.marginBottom = '10px';
                        currentSpan.style.borderRadius = '4px'; // block radius
                        currentSpan.style.fontFamily = CODE_FONT;
                    }
                    mode = ParserMode.BLOCK;
                    consecutiveBackticks = 0;
                }
            }
            // Do not append backticks to textContent (hide markers)
            // ensureCurrentSpan();
            // currentSpan!.textContent += char;
            isStartOfLine = false;
            // Reset other counters
            consecutiveAsterisks = 0;
            continue;
        }
        // --- NON-BACKTICK HANDLING ---
        // Check if we are closing a Code Block or Inline Code
        if (consecutiveBackticks > 0) {
            if (mode === ParserMode.INLINE) {
                if (consecutiveBackticks === 1) {
                    switchMode(ParserMode.TEXT);
                }
            }
            else if (mode === ParserMode.BLOCK) {
                if (consecutiveBackticks >= 3) {
                    switchMode(ParserMode.TEXT);
                }
            }
            consecutiveBackticks = 0;
        }
        // If we are in code block/inline, we just print the char and continue
        if (mode === ParserMode.BLOCK || mode === ParserMode.INLINE) {
            ensureCurrentSpan();
            currentSpan.textContent += char; // textContent preserves spaces better
            if (char === '\n')
                isStartOfLine = true;
            else
                isStartOfLine = false;
            continue;
        }
        // --- HEADING HANDLING ---
        if (char === '#' && isStartOfLine && mode === ParserMode.TEXT) {
            switchMode(ParserMode.HEADING);
            // Hide heading marker
            // ensureCurrentSpan();
            // currentSpan!.textContent += char;
            isStartOfLine = false;
            continue;
        }
        if (mode === ParserMode.HEADING) {
            if (char === '\n') {
                switchMode(ParserMode.TEXT);
                ensureCurrentSpan();
                currentSpan.textContent += char;
                isStartOfLine = true;
            }
            else {
                ensureCurrentSpan();
                currentSpan.textContent += char;
                isStartOfLine = false;
            }
            continue;
        }
        // --- BOLD / ITALIC HANDLING ---
        if (char === '*') {
            consecutiveAsterisks++;
            if (mode === ParserMode.TEXT) {
                if (consecutiveAsterisks === 1) {
                    switchMode(ParserMode.ITALIC);
                    justOpened = true;
                }
                // Note: If consecutiveAsterisks hits 2, we handled it in ITALIC upgrade block below
                // because we switched mode to ITALIC on count 1.
            }
            else if (mode === ParserMode.ITALIC && justOpened && consecutiveAsterisks === 2) {
                // Upgrade to BOLD
                if (currentSpan) {
                    currentSpan.style.fontStyle = 'normal'; // undo italic
                    currentSpan.style.fontWeight = 'bold';
                }
                mode = ParserMode.BOLD;
                openerAsterisks = 2;
                justOpened = true;
            }
            // Hide asterisk markers
            // ensureCurrentSpan();
            // currentSpan!.textContent += char;
            isStartOfLine = false;
            continue;
        }
        else {
            // Non-asterisk char
            // Check if we just finished a closing sequence for BOLD/ITALIC
            // or if we finished an opening sequence
            if (consecutiveAsterisks > 0) {
                if (justOpened) {
                    // We finished the opening sequence (e.g. *h or **h)
                    justOpened = false;
                    consecutiveAsterisks = 0;
                }
                else {
                    // We finished a potential closing sequence
                    let closed = false;
                    if (mode === ParserMode.BOLD && consecutiveAsterisks === 2) {
                        switchMode(ParserMode.TEXT);
                        closed = true;
                    }
                    else if (mode === ParserMode.ITALIC && consecutiveAsterisks === 1) {
                        switchMode(ParserMode.TEXT);
                        closed = true;
                    }
                    consecutiveAsterisks = 0;
                }
            }
            // Normal text processing
            ensureCurrentSpan();
            currentSpan.textContent += char;
            if (char === '\n')
                isStartOfLine = true;
            else
                isStartOfLine = false;
        }
    }
}
//# sourceMappingURL=MarkdownParser.js.map