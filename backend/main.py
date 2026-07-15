from typing import List
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from pydantic import BaseModel
import httpx

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"]
)

OLAMA_URL = "http://localhost:11434/api/chat"

class Message(BaseModel):
    role : str
    content : str


class ChatRequest(BaseModel):
    messages : List[Message]
    model : str = "qwen3:8b"
    think : bool = False

class SwitchModel(BaseModel):
    model : str = "qwen3:8b"


@app.get("/")
async def home():
    return {"status": "Nexus backend is running"}


@app.post("/chat")
async def chat(request : ChatRequest):

    req_msg_dict = []

    for i in request.messages:
        conversion = i.model_dump()
        req_msg_dict.append(conversion)

    payload = {
        "model" : request.model,
        "messages" : req_msg_dict,
        "stream" : False,
        "think" : request.think,
        "options" : {"num_ctx":4096}
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(OLAMA_URL,json=payload)
        data = response.json()

    return {"reply" : data["message"]["content"]}



@app.post("/switch-model")
async def switch(switch : SwitchModel):

    model_list = ["qwen3:8b","qwen3:14b"]

    model_list.remove(switch.model)

    for model in model_list:
        payload_unload = {
            "model" : model,
            "messages" : [],
            "keep_alive" : 0
        }

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(OLAMA_URL,json=payload_unload)

    payload_load = {
        "model" : switch.model,
        "messages" : [],
        "stream" : False
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        response  = await client.post(OLAMA_URL,json=payload_load)
        data = response.json()


    return {"status" : "switched","active_model":switch.model}