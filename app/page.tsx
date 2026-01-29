'use client'
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BsChatDots, BsSend } from "react-icons/bs";
import { IoClose } from "react-icons/io5";

export default function Home() {
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>('');
  const [istyping, setIstyping] = useState<boolean>(false)
  const [messages, setMessages] = useState([
    {id: 1, text: 'Hi there 👋. How can i help you today?', sender: 'bot'}]
  )

  const inputRef = useRef<HTMLInputElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if(isChatOpen){
      let timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 800);
      return () => clearTimeout(timer)
    }
  }, [isChatOpen]);

  useEffect(() => {
    chatRef.current?.scrollTo({top: chatRef.current.scrollHeight, behavior: 'smooth'})
  },[messages])


  const handleSendMessage = async () => {
    if(inputValue.trim() === '') return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user'
    }
    setMessages(prev => [...prev, userMessage]);

    const currentInput = inputValue;
    setInputValue('');
    setIstyping(true);

    try {
      const res = await fetch('/api/chat', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: currentInput }),
    });

    if (!res.ok) throw new Error('API request failed');

    const data = await res.json();

    const botMsg = {
      id: Date.now() + 1,
      text: data.text,
      sender: 'bot'
    };
    setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.log(error)
    }finally{
      setIstyping(false)
    }

  }


  return (
    <main className="w-screen h-screen relative">
      <div
      onClick={() => setIsChatOpen(true)} 
      className={`absolute bottom-10 right-10 w-12 h-12 rounded-full bg-black flex items-center justify-center cursor-pointer
       transition-all duration-500 ease-in-out hover:scale-105 ${isChatOpen ? 'scale-0 opacity-0 pointer-events-none rotate-180' : 'scale-100 opacity-100'}`}>
        <BsChatDots className="text-2xl text-white" />
      </div>
        <div className={`absolute bottom-10 right-10 w-80 h-100 bg-gray-50 rounded-3xl shadow-2xl grid grid-rows-15 overflow-hidden transition-all duration-300 ease-in-out
          ${isChatOpen ? 'opacity-100 delay-300' : 'opacity-0 pointer-events-none'}`}>
        <div className="row-span-2 bg-black text-white flex items-center justify-center px-4">
          <div className="w-full h-full flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full overflow-hidden">
                <Image
                src='/images/bot.png'
                alt="bot"
                width={1000}
                height={1000}
                className="object-cover w-ull h-full" />
              </div>
              <p className="font-semibold font-techno">LameBot</p>
            </div>
            <div className="cursor-pointer w-7 h-7 rounded-full flex items-center justify-center transition-colors hover:bg-gray-800">
              <IoClose
              onClick={() => setIsChatOpen(false)} 
              className="text-2xl" />
            </div>
          </div>
        </div>

        <div 
        ref={chatRef}
        className="row-span-10 bg-gray-50 mx-4 overflow-y-auto flex flex-col gap-4 py-3 ">
          {messages.map((msg) => (
            <div 
            key={msg.id} 
            className={`flex items-end gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 shadow-sm bg-white">
                <Image 
                src={msg.sender === 'bot' ? '/images/bot.png' : '/images/user.png'} 
                alt="iamge" 
                width={28} 
                height={28} 
                className="object-cover" />
              </div>
              <div className={`max-w-[75%] px-3 py-2 text-sm shadow-sm ${msg.sender === 'bot' ? 'bg-white rounded-t-xl rounded-r-xl text-gray-800' : 'bg-black text-white rounded-t-xl rounded-l-xl'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {istyping && (
            <div className="flex items-end gap-2 animate-pulse">
              <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 shadow-sm">
                <Image src='/images/bot.png' alt="bot" width={28} height={28} className="object-cover" />
              </div>
              <div className="bg-whtie px-3 py-2 rounded-l-xl rounded-r-xl shadow-sm">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"></span>
                </div>
              </div>
            </div>
          )}
        </div>

        <section className="row-span-3 bg-white border-t border-gray-200 flex flex-col justify-between items-center px-4 py-2">
          <div className="w-full h-10 relative">
            <input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask me anything..."
            className="w-full h-10 rounded-full outline-none border border-gray-200 bg-gray-50 pl-3 pr-11 text-gray-500 text-[12px]"
            />
            <div
            onClick={handleSendMessage}
            className={`absolute inset-y-0 my-auto right-2 w-7 h-7 rounded-full text-white flex items-center justify-center
              ${inputValue.length ? 'bg-black cursor-pointer transition ease-in-out hover:scale-102' : 'bg-gray-600 pointer-events-none'}`}>
              <BsSend />
            </div>
          </div>
          <p className="text-[10px] text-gray-700">This bot can make mistakes. Always verify critical information.</p>
        </section>
      </div>
    </main>
  );
}
