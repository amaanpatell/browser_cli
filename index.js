import "dotenv/config";
import { chromium } from "playwright";
import { Agent, run, tool, setTracingDisabled } from "@openai/agents";
import { aisdk } from "@openai/agents-extensions";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import kleur from "kleur";
import createBrowserTools from "./createBrowserTools.js";
import SYSTEM_PROMPT from "./SYSTEM_PROMPT.js";

// --- System Configuration ---

setTracingDisabled(true);

if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  console.error(
    kleur.red(
      "GOOGLE_GENERATIVE_AI_API_KEY not found in .env file. Please add it to proceed."
    )
  );
  process.exit(1);
}

const model = aisdk(google("gemini-2.0-flash"));

// --- Agent Execution Logic ---

const runAgentTask = async (message) => {
  let browser = null;
  try {
    browser = await chromium.launch({
      headless: false,
    });
    const page = await browser.newPage();
    const browserTools = createBrowserTools(page);

    const agent = new Agent({
      name: "BrowseMe Agent",
      instructions: SYSTEM_PROMPT,
      tools: browserTools,
      model,
    });


    const result = await run(agent, message, { maxTurns: 25 });

    console.log("Final Output:", result.finalOutput);

    console.log("Task completed");
    await new Promise((resolve) => setTimeout(resolve, 3000));
  } catch (error) {
    console.error(
      kleur.red("\nAn error occurred during the agent execution:"),
      error
    );
  } finally {
    if (browser) {
      await browser.close();
      console.log(kleur.gray("Browser closed."));
    }
  }
};

// --- Main Application Logic ---

const main = async () => {

  const task = 'go to "localhost:5173" and login with amaan@code.com and password "Amaanasp" then login';
  await runAgentTask(task);
  
  console.log(("Task completed."));
  process.exit(0);
};

main();