import Groq from "groq-sdk";
import { env } from "../../config/env";
import { AIAssistantRepository } from "./ai-assistant.repository";
import {
  AskAssistantRequest,
  AskAssistantResponse,
  ChatMessage,
} from "./ai-assistant.types";

export class AIAssistantService {
  private groq: Groq;
  private repository: AIAssistantRepository;

  constructor() {
    this.groq = new Groq({
      apiKey: env.GROQ_API_KEY,
    });
    this.repository = new AIAssistantRepository();
  }

  private getTools() {
    return [
      {
        type: "function" as const,
        function: {
          name: "get_customers_with_pending_payments",
          description:
            "Get customers who still have outstanding balances to pay. Returns customer name, total pending balance, number of pending sales, and latest sale date.",
          parameters: {
            type: "object",
            properties: {
              customer_name: {
                type: "string",
                description:
                  "Optional customer name filter (full or partial match)",
              },
              min_balance: {
                type: "number",
                description:
                  "Optional minimum outstanding balance filter (e.g., 5000)",
              },
              limit: {
                type: "number",
                description:
                  "Optional number of customers to return (default all, max 100)",
              },
            },
            required: [],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_sales_today",
          description:
            "Get today's sales summary including total sales amount, revenue collected, and number of orders",
          parameters: {
            type: "object",
            properties: {},
            required: [],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_product_stock",
          description:
            "Search for products by name or SKU and get their current stock levels, prices, and details",
          parameters: {
            type: "object",
            properties: {
              search_term: {
                type: "string",
                description:
                  "Product name or SKU to search for (e.g., 'Green Tea', 'GT-001')",
              },
            },
            required: ["search_term"],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_all_products",
          description:
            "Get complete list of all active products with their stock levels and prices",
          parameters: {
            type: "object",
            properties: {},
            required: [],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_low_stock_products",
          description:
            "Get list of products with low stock (10 or fewer units remaining)",
          parameters: {
            type: "object",
            properties: {},
            required: [],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_out_of_stock_products",
          description:
            "Get list of products that are completely out of stock (0 units)",
          parameters: {
            type: "object",
            properties: {},
            required: [],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_best_selling_products",
          description:
            "Get the best-selling products ranked by total quantity sold, includes revenue and order count",
          parameters: {
            type: "object",
            properties: {
              limit: {
                type: "number",
                description:
                  "Number of top products to return (default: 10, max: 50)",
              },
            },
            required: [],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_sales_by_date_range",
          description:
            "Get sales data for a specific date range with summary statistics",
          parameters: {
            type: "object",
            properties: {
              start_date: {
                type: "string",
                description:
                  "Start date in YYYY-MM-DD format (e.g., '2024-01-01')",
              },
              end_date: {
                type: "string",
                description:
                  "End date in YYYY-MM-DD format (e.g., '2024-01-31')",
              },
            },
            required: ["start_date", "end_date"],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_product_categories",
          description: "Get list of all product categories in the inventory",
          parameters: {
            type: "object",
            properties: {},
            required: [],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_products_by_category",
          description: "Get all products in a specific category",
          parameters: {
            type: "object",
            properties: {
              category: {
                type: "string",
                description: "Category name (e.g., 'Beverages', 'Snacks')",
              },
            },
            required: ["category"],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_sales_statistics",
          description:
            "Get overall sales statistics including total sales, revenue, and outstanding balances",
          parameters: {
            type: "object",
            properties: {},
            required: [],
          },
        },
      },
      {
        type: "function" as const,
        function: {
          name: "get_product_statistics",
          description:
            "Get inventory statistics including total products, low stock items, and inventory value",
          parameters: {
            type: "object",
            properties: {},
            required: [],
          },
        },
      },
    ];
  }

  private async executeFunction(
    schemaName: string,
    functionName: string,
    args: any,
  ): Promise<any> {
    console.log(`Executing function: ${functionName}`, args);

    try {
      switch (functionName) {
        case "get_customers_with_pending_payments":
          return await this.repository.getCustomersWithPendingPayments(
            schemaName,
            {
              customer_name: args.customer_name,
              min_balance:
                args.min_balance !== undefined
                  ? Number(args.min_balance)
                  : undefined,
              limit: args.limit !== undefined ? Number(args.limit) : undefined,
            },
          );

        case "get_sales_today":
          return await this.repository.getTodaySales(schemaName);

        case "get_product_stock":
          return await this.repository.getProductStock(
            schemaName,
            args.search_term,
          );

        case "get_all_products":
          return await this.repository.getAllProductsStock(schemaName);

        case "get_low_stock_products":
          return await this.repository.getLowStockProducts(schemaName);

        case "get_out_of_stock_products":
          return await this.repository.getOutOfStockProducts(schemaName);

        case "get_best_selling_products":
          const limit = Math.min(args.limit || 10, 50);
          return await this.repository.getBestSellingProducts(
            schemaName,
            limit,
          );

        case "get_sales_by_date_range":
          return await this.repository.getSalesByDateRange(
            schemaName,
            args.start_date,
            args.end_date,
          );

        case "get_product_categories":
          return await this.repository.getProductCategories(schemaName);

        case "get_products_by_category":
          return await this.repository.getProductsByCategory(
            schemaName,
            args.category,
          );

        case "get_sales_statistics":
          return await this.repository.getSalesStatistics(schemaName);

        case "get_product_statistics":
          return await this.repository.getProductStatistics(schemaName);

        default:
          throw new Error(`Unknown function: ${functionName}`);
      }
    } catch (error: any) {
      console.error(`Error executing function ${functionName}:`, error);
      throw error;
    }
  }

  async askAssistant(
    schemaName: string,
    data: AskAssistantRequest,
  ): Promise<AskAssistantResponse> {
    const businessInfo = await this.repository.getBusinessInfo(schemaName);

    const systemPrompt = `You are an intelligent AI assistant for ${businessInfo.business_name}, a ${businessInfo.business_type}.

Your role is to help employees by answering questions about:
- Sales performance (daily, weekly, monthly, yearly)
- Product inventory and stock levels
- Best-selling products and sales analytics
- Business statistics and performance metrics
- Product categories and organization

You have access to real-time business data through function calls. When you need data, call the appropriate function(s).

Guidelines:
- Be friendly, professional, and concise
- Format numbers nicely:
  * Use $ for currency (e.g., $1,234.56)
  * Use commas for thousands
  * Round decimals to 2 places
- When showing lists, use clear formatting
- If you need to call multiple functions, do so
- If you don't have enough information, ask clarifying questions
- If the user asks something unrelated to the business, politely redirect them

Examples of good responses:
- "Today's sales: $1,234.56 from 15 orders"
- "Green Tea has 50 units in stock at $5.99 each"
- "Your top 3 sellers are: 1. Green Tea (45 sold), 2. Black Coffee (32 sold), 3. Muffin (28 sold)"`;

    let messages: any[] = [
      { role: "system", content: systemPrompt },
      ...(data.chatHistory || []),
      { role: "user", content: data.message },
    ];

    let response = await this.groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: messages,
      tools: this.getTools(),
      tool_choice: "auto",
      max_tokens: 1024,
      temperature: 0.7,
    });

    let assistantMessage = response.choices[0].message;

    const maxIterations = 5;
    let iterations = 0;

    while (assistantMessage.tool_calls && iterations < maxIterations) {
      iterations++;

      messages.push(assistantMessage);

      for (const toolCall of assistantMessage.tool_calls) {
        if (!("function" in toolCall)) {
          continue;
        }

        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments || "{}");

        try {
          const functionResult = await this.executeFunction(
            schemaName,
            functionName,
            functionArgs,
          );

          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(functionResult),
          });
        } catch (error: any) {
          console.error(
            `Error executing function ${functionName}:`,
            error.message,
          );

          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify({
              error: `Failed to execute ${functionName}: ${error.message}`,
            }),
          });
        }
      }

      response = await this.groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: messages,
        tools: this.getTools(),
        tool_choice: "auto",
        max_tokens: 1024,
        temperature: 0.7,
      });

      assistantMessage = response.choices[0].message;
    }

    const finalResponse =
      assistantMessage.content ||
      "I'm sorry, I couldn't process your request. Please try again.";

    const updatedHistory: ChatMessage[] = [
      ...(data.chatHistory || []),
      { role: "user", content: data.message },
      { role: "assistant", content: finalResponse },
    ];

    const trimmedHistory = updatedHistory.slice(-10);

    return {
      response: finalResponse,
      chatHistory: trimmedHistory,
    };
  }
}
