# LangGraph — notes for MT-01

Installed: `langgraph==1.2.24` (and `langgraph-checkpoint==4.3.2`) — `pip show langgraph` in `.venv`, 2026-12-01.
Pages fetched 2026-12-01; bullets are paraphrased from those pages only. Details (state schema, nodes, tools) → next chapter.

## 1. Graph basics — state, nodes, edges
URL: https://docs.langchain.com/oss/python/langgraph/graph-api

- A graph = **State** (shared snapshot, usually a typed schema) + **Nodes** (functions that read state and return updates) + **Edges** (fixed or conditional: which node runs next). "Nodes do the work; edges decide what runs next."
- Nodes return **only what changed** (partial updates). Each state key has a **reducer**: none → the value is overwritten; e.g. `Annotated[list[str], operator.add]` → appended.
- Build with `StateGraph(State)`, add nodes and edges, then **`.compile()`** — required before `invoke`/`stream`; checkpointers and breakpoints are attached at compile time.
- Runs in "super-steps" (Pregel style); ends when no node is active. Default recursion limit: 10,007 super-steps (from 1.1.4).

## 2. Persistence — checkpointers
URL: https://docs.langchain.com/oss/python/langgraph/persistence

- **Checkpointer** = saves the graph state of one **thread** (short-term memory); a **Store** keeps data across threads (long-term memory).
- Enables resuming, human-in-the-loop, time travel and fault tolerance. Select the thread with `{"configurable": {"thread_id": "..."}}`.
- `builder.compile(checkpointer=..., store=...)`.
- `InMemorySaver`/`MemorySaver` live in RAM → lost on restart. The page suggests `PostgresSaver` for production (fits our PostgreSQL block) and `SqliteSaver` for local dev.

## 3. Human-in-the-loop — interrupts
URL: https://docs.langchain.com/oss/python/langgraph/interrupts

- `interrupt(value)` inside a node **pauses** the graph and saves state; `value` must be JSON-serializable. → our **"lecturer approves"** pause (`AGENT.md` Flow A).
- Needs a **checkpointer** + a **thread_id** + the `interrupt()` call. No checkpointer → interrupts do not work.
- Resume by invoking again on the same thread with `Command(resume=...)`; that value becomes the return value of `interrupt()`.
- On resume the node **restarts from the top** → code before `interrupt()` runs again, so keep it idempotent; do not wrap `interrupt()` in a bare `try/except`.
- Version notes on the page: `response_schema` needs `langgraph>=1.2.12`; `invoke(..., version="v2")` returns `.value` and `.interrupts`, otherwise interrupts appear under `result["__interrupt__"]`.
