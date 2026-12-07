import { useState, type FormEvent } from 'react'
import { ArrowUp, Landmark, MessageCircle, UserRound } from 'lucide-react'
import { api } from '@/api'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Message, MessageAvatar, MessageContent } from '@/components/ui/message'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'

type ChatMessage = { role: 'user' | 'assistant'; text: string }

export function ChatPanel() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function send(text: string) {
    const message = text.trim()
    if (!message || busy) return
    setInput('')
    setError('')
    setMessages((current) => [...current, { role: 'user', text: message }])
    setBusy(true)
    try {
      const reply = await api.chat(message)
      setMessages((current) => [...current, { role: 'assistant', text: reply.answer }])
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "L'assistant ne répond pas pour le moment.")
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void send(input)
  }

  return (
    <Card className="flex h-[min(740px,calc(100vh-190px))] min-h-[500px] flex-col gap-0 overflow-hidden">
      <CardHeader className="border-b">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-md bg-muted"><MessageCircle className="size-5" /></span>
          <div><CardTitle>Assistant bancaire</CardTitle><CardDescription>Questions sur vos bénéficiaires et virements</CardDescription></div>
        </div>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6">
        <MessageScrollerProvider autoScroll><MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="mx-auto max-w-3xl gap-5 pb-4">
              {messages.length === 0 && (
                <div className="flex min-h-72 flex-col items-center justify-center gap-4 text-center">
                  <span className="flex size-11 items-center justify-center rounded-lg bg-muted"><Landmark className="size-6" /></span>
                  <div><h2 className="font-semibold">Comment puis-je vous aider ?</h2><p className="mt-1 text-sm text-muted-foreground">L'assistant peut consulter vos opérations enregistrées.</p></div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => void send('Liste mes bénéficiaires.')}>Mes bénéficiaires</Button>
                    <Button variant="outline" size="sm" onClick={() => void send('Quels virements sont en attente ?')}>Virements en attente</Button>
                  </div>
                </div>
              )}
              {messages.map((message, index) => (
                <MessageScrollerItem key={index} messageId={String(index)} scrollAnchor={message.role === 'user'}>
                  <Message align={message.role === 'user' ? 'end' : 'start'}>
                    <MessageAvatar>{message.role === 'user' ? <UserRound className="size-4" /> : <Landmark className="size-4" />}</MessageAvatar>
                    <MessageContent>
                      <Bubble variant={message.role === 'user' ? 'default' : 'secondary'} align={message.role === 'user' ? 'end' : 'start'}>
                        <BubbleContent className="whitespace-pre-wrap">{message.text}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
              {busy && <MessageScrollerItem messageId="loading"><Message><MessageAvatar><Landmark className="size-4" /></MessageAvatar><MessageContent><Bubble variant="secondary"><BubbleContent>Réponse en cours…</BubbleContent></Bubble></MessageContent></Message></MessageScrollerItem>}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller></MessageScrollerProvider>
        {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
        <form onSubmit={submit} className="mx-auto w-full max-w-3xl">
          <InputGroup>
            <InputGroupTextarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Écrivez votre question…" aria-label="Votre question" disabled={busy} rows={2} onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }} />
            <InputGroupAddon align="block-end" className="justify-end">
              <InputGroupButton type="submit" variant="default" size="icon-sm" disabled={busy || !input.trim()} aria-label="Envoyer"><ArrowUp /></InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </CardContent>
    </Card>
  )
}
