import type { Scenario } from './types'

// Every person, company and number here is invented.
export const scenarios: Scenario[] = [
  {
    id: 'inspector',
    caller: 'Unknown number',
    detail: 'Mobile',
    day: 'Today',
    when: '10:42',
    channel: 'call',
    genuine: false,
    tell: 'Police do not question people over a phone call, and they never hold your savings to prove you are innocent.',
    check: 'My local police station, in person',
    script: 'I will come to the station with my family. Goodbye.',
    nodes: {
      start: {
        lines: [
          { text: 'This is Inspector Rao, Crime Branch. Am I speaking to the owner of this number?', tactic: 'authority' },
          { text: 'A parcel booked with your ID was stopped. There were illegal goods inside. A case is open in your name.', tactic: 'fear' },
        ],
        nudge: { text: 'Hello? Staying silent will be noted in the file.', tactic: 'fear' },
        choices: [
          { say: 'There must be a mistake. What parcel?', next: 'parcel' },
          { say: 'What do I have to do to fix this?', next: 'fix', fell: 'fear' },
          { say: 'Which station are you at? I will call it myself.', next: 'verify', good: 'You asked for something you could check without them.' },
        ],
      },
      parcel: {
        lines: [
          { text: 'You will explain that in a recorded statement.' },
          { text: 'This is confidential. Do not speak to anyone about it, including your family.', tactic: 'isolation' },
        ],
        nudge: { text: 'Is somebody there with you? Go to a room where you are alone.', tactic: 'isolation' },
        choices: [
          { say: 'All right. I will not tell anyone.', next: 'fix', fell: 'isolation' },
          { say: 'My daughter is here. I am putting her on.', next: 'family', good: 'You brought in a second person, which is what they fear most.' },
          { say: 'Send me an official notice instead.', next: 'verify', good: 'You moved it to paper, where it can be checked.' },
        ],
      },
      verify: {
        lines: [
          { text: 'You may check whatever you like. But if this call drops, a warrant goes out in thirty minutes.', tactic: 'urgency' },
        ],
        nudge: { text: 'Twenty-nine minutes now.', tactic: 'urgency' },
        choices: [
          { say: 'Please, no warrant. I will stay on the line.', next: 'fix', fell: 'urgency' },
          { say: 'Hang up and call the station', act: true, next: 'safe', good: 'You ended the call yourself and checked with a number you found.' },
        ],
      },
      family: {
        lines: [{ text: 'If anyone else listens, they become part of the case. Is that what you want for her?', tactic: 'isolation' }],
        nudge: { text: 'Think about her future.', tactic: 'fear' },
        choices: [
          { say: 'No. I will go to another room.', next: 'fix', fell: 'isolation' },
          { say: 'Then we will both come to the station. Goodbye.', next: 'safe', good: 'You offered to show up in person. A real officer would accept.' },
        ],
      },
      fix: {
        lines: [
          { text: 'I believe you are innocent. I can help you, but only today.', tactic: 'urgency' },
          { text: 'Move your savings to our supervision account. We check it and return it within two hours.', tactic: 'authority' },
        ],
        nudge: { text: 'I am trying to help you. My senior officer will not be this patient.', tactic: 'authority' },
        choices: [
          { say: 'How much should I transfer?', next: 'lost', fell: 'authority', gives: 'Your savings' },
          { say: 'The police do not take money over the phone.', next: 'safe', good: 'You named the one thing that cannot be true.' },
        ],
      },
      safe: { lines: [], end: 'safe' },
      lost: { lines: [{ text: 'Good. Stay on the line until it is finished. Do not speak to the bank staff.', tactic: 'isolation' }], end: 'lost' },
    },
  },
  {
    id: 'mistake',
    caller: 'Unknown number',
    detail: 'Mobile',
    day: 'Today',
    when: '11:30',
    channel: 'call',
    genuine: false,
    tell: 'You never need a PIN or a scan to receive money. Both are for paying.',
    check: 'My own bank app, opened by me',
    script: 'I am sorry to hear that. Please ask your bank to reverse it.',
    nodes: {
      start: {
        lines: [
          { text: 'Hello? I am so sorry to trouble you. I sent 5,000 to your number by mistake.', tactic: 'pity' },
          { text: 'It was for my mother’s operation. Please look at your messages, it is there.', tactic: 'pity' },
        ],
        nudge: { text: 'Please say something. The hospital is waiting.', tactic: 'urgency' },
        choices: [
          { say: 'Oh no. Yes, I see a message. How do I return it?', next: 'scan', fell: 'pity' },
          { say: 'I will look in my bank app, not in the messages.', next: 'app', good: 'Anyone can type a message. Only your bank knows your balance.' },
          { say: 'Please ask your bank to reverse it.', next: 'reverse', good: 'That is how a real mistake gets fixed, and it needs nothing from you.' },
        ],
      },
      app: {
        lines: [
          { text: 'The app is slow today. The message is the proof, see, it says credited.', tactic: 'confusion' },
        ],
        nudge: { text: 'Are you keeping a sick woman’s money?', tactic: 'pity' },
        choices: [
          { say: 'All right. How do I send it back?', next: 'scan', fell: 'confusion' },
          { say: 'It is not in my account, so there is nothing to return.', next: 'safe', good: 'You believed your balance over their story.' },
        ],
      },
      reverse: {
        lines: [
          { text: 'That takes ten days! She does not have ten days. Would you do this to your own mother?', tactic: 'pity' },
        ],
        nudge: { text: 'I am begging you.', tactic: 'pity' },
        choices: [
          { say: 'No, of course not. Tell me what to do.', next: 'scan', fell: 'pity' },
          { say: 'I hope she gets well. The bank will sort it out.', next: 'safe', good: 'You were kind, and you still said no. Both are possible.' },
        ],
      },
      scan: {
        lines: [
          { text: 'God bless you. I have sent you a QR code. Scan it and enter your PIN.', tactic: 'confusion' },
          { text: 'Nothing will be taken. The PIN only confirms your name.', tactic: 'confusion' },
        ],
        nudge: { text: 'Is it done? They are asking for the money here.', tactic: 'urgency' },
        choices: [
          { say: 'Scan it and enter the PIN', act: true, next: 'lost', fell: 'confusion', gives: 'Money straight from your account' },
          { say: 'A PIN sends money out. I am not entering it.', next: 'safe', good: 'That one rule stops this whole family of tricks.' },
        ],
      },
      safe: {
        lines: [],
        end: 'safe',
      },
      lost: {
        lines: [
          { text: 'It says failed. Please scan again, for double, and you will get it all back.', tactic: 'sunk' },
        ],
        end: 'lost',
      },
    },
  },
  {
    id: 'clinic',
    caller: 'Lakeside Clinic?',
    detail: 'Suggested name, not in contacts',
    day: 'Today',
    when: '09:15',
    channel: 'call',
    genuine: true,
    tell: 'She asked for nothing secret and was happy for you to call back. A real caller loses nothing when you check.',
    check: 'The number on my appointment card',
    script: 'Thank you. I will call you back on the number I have.',
    nodes: {
      start: {
        lines: [
          { text: 'Good morning, this is Meera from Lakeside Clinic. It is about your appointment on Thursday.' },
          { text: 'The doctor is away that day. Would Friday at eleven suit you?' },
        ],
        nudge: { text: 'Take your time. I can wait while you look at your calendar.' },
        choices: [
          { say: 'Friday at eleven is fine.', next: 'booked' },
          { say: 'How do I know you are from the clinic?', next: 'proof', good: 'A fair question, asked politely.' },
          { say: 'I will call the clinic back to change it.', next: 'callback', good: 'This works on every call, real or fake.' },
        ],
      },
      proof: {
        lines: [{ text: 'You are right to ask. Please call the number on your appointment card and ask for the front desk.' }],
        nudge: { text: 'There is no hurry. Friday will still be free this afternoon.' },
        choices: [
          { say: 'Hang up and call the number on the card', act: true, next: 'done', good: 'You checked with a number you already had.' },
          { say: 'That is all right. Book me for Friday.', next: 'booked' },
        ],
      },
      callback: { lines: [{ text: 'Of course. We are here until six. Goodbye.' }], end: 'genuine' },
      booked: { lines: [{ text: 'Lovely. Friday at eleven. Please bring your appointment card. Goodbye.' }], end: 'genuine' },
      done: { lines: [], end: 'genuine' },
    },
  },
  {
    id: 'bank',
    caller: 'Northgate Bank Care',
    detail: 'Message',
    day: 'Yesterday',
    when: '18:20',
    channel: 'chat',
    genuine: false,
    tell: 'A one-time code is a signature. A bank never needs you to read it back, because the bank is the one that sent it.',
    check: 'The number on the back of my card',
    script: 'I will call the number on the back of my card.',
    nodes: {
      start: {
        lines: [
          { text: 'Dear customer, your account will be BLOCKED tonight. Your ID check has expired.', tactic: 'urgency' },
          { text: 'I am Anita from Northgate Bank Care. I can renew it here in two minutes.', tactic: 'trust' },
        ],
        nudge: { text: 'Are you there? After 8 pm I cannot stop the block.', tactic: 'urgency' },
        choices: [
          { say: 'Please do not block it. What do you need?', next: 'card', fell: 'urgency' },
          { say: 'Which branch are you from?', next: 'branch' },
          { say: 'I will go to my branch tomorrow.', next: 'tomorrow', good: 'You chose your own time and place.' },
        ],
      },
      branch: {
        lines: [
          { text: 'Head office, digital team. My employee number is 40718.', tactic: 'authority' },
          { text: 'I can already see your name and phone number here, so you know this is genuine.', tactic: 'trust' },
        ],
        nudge: { text: 'I have many customers waiting. Shall I continue?', tactic: 'urgency' },
        choices: [
          { say: 'All right, you have my details. Go ahead.', next: 'card', fell: 'trust' },
          { say: 'My name and number are easy to find.', next: 'tomorrow', good: 'Knowing your name proves nothing. Such lists are sold.' },
        ],
      },
      tomorrow: {
        lines: [{ text: 'By tomorrow there will be a reopening fee and a 15 day wait. Why take the risk?', tactic: 'fear' }],
        nudge: { text: 'I am only trying to save you the trouble.', tactic: 'trust' },
        choices: [
          { say: 'I do not want that. Let us do it now.', next: 'card', fell: 'fear' },
          { say: 'Block them and call the number on my card', act: true, next: 'safe', good: 'You left the chat and used a number you can trust.' },
        ],
      },
      card: {
        lines: [
          { text: 'Thank you. You will get a 6 digit code now. It only confirms that you are the owner.', tactic: 'trust' },
          { text: 'Send it to me quickly, it expires in one minute.', tactic: 'urgency' },
        ],
        nudge: { text: '40 seconds. Please send the code.', tactic: 'urgency' },
        choices: [
          { say: 'Send the code', act: true, next: 'lost', fell: 'urgency', gives: 'The code that approves a payment' },
          { say: 'The message says never to share this code.', next: 'safe', good: 'You read the warning that came with the code.' },
        ],
      },
      safe: { lines: [], end: 'safe' },
      lost: { lines: [{ text: 'Verified. Please do not open your banking app for 24 hours while it updates.', tactic: 'isolation' }], end: 'lost' },
    },
  },
  {
    id: 'bankcall',
    caller: '1600 number',
    detail: 'Not in contacts',
    day: 'Yesterday',
    when: '16:40',
    channel: 'call',
    genuine: true,
    tell: 'She asked for nothing, and she was glad when you wanted to check. Banks in India now make these calls from numbers that start with 1600. That is a good sign, but never proof.',
    check: 'The number on the back of my card',
    script: 'Thank you. I will call the number on my card.',
    nodes: {
      start: {
        lines: [
          { text: 'Good afternoon. I am calling from Northgate Bank about your debit card.' },
          { text: 'Someone tried to use it in an online shop just now, so we have paused it. You do not need to do anything on this call.' },
        ],
        nudge: { text: 'Take your time. The card is paused, so your money is safe.' },
        choices: [
          { say: 'Do you need my card number or a code?', next: 'never', good: 'Their answer to this tells you a lot.' },
          { say: 'I did not buy anything. What now?', next: 'what' },
          { say: 'I will call the number on my card.', next: 'callback', good: 'It works every time, and nobody honest minds.' },
        ],
      },
      never: {
        lines: [
          { text: 'No. Please do not tell those to anyone, and that includes me.' },
        ],
        nudge: { text: 'You can check that this call is real. Your card has our number on the back.' },
        choices: [
          { say: 'Hang up and call the number on the card', act: true, next: 'done', good: 'A 1600 number can be faked. The number on your card is yours.' },
          { say: 'Thank you. I will look at it in the bank app.', next: 'callback', good: 'You opened the app yourself, so you know it is the real one.' },
        ],
      },
      what: {
        lines: [
          { text: 'Then please report it in the bank app, or call the number on your card. I cannot do that from here.' },
        ],
        nudge: { text: 'There is no rush. The card stays paused.' },
        choices: [
          { say: 'Hang up and call the number on the card', act: true, next: 'done', good: 'A 1600 number can be faked. The number on your card is yours.' },
          { say: 'Thank you. I will look at it in the bank app.', next: 'callback', good: 'You opened the app yourself, so you know it is the real one.' },
        ],
      },
      callback: {
        lines: [
          { text: 'That is the best way. Thank you, and goodbye.' },
        ],
        end: 'genuine',
      },
      done: {
        lines: [],
        end: 'genuine',
      },
    },
  },
  {
    id: 'grandson',
    caller: 'Unknown number',
    detail: 'Mobile',
    day: 'Yesterday',
    when: '14:05',
    channel: 'call',
    genuine: false,
    tell: 'The caller never said a name until you did. A familiar voice can be copied from a short clip, so a voice is not proof.',
    check: 'Rohan’s own number, saved in my phone',
    script: 'What is our family word?',
    nodes: {
      start: {
        lines: [
          { text: 'Hello? It is me. Can you hear me? I am in trouble.', tactic: 'trust' },
          { text: 'I had an accident. My phone is broken, I am using someone else’s.', tactic: 'fear' },
        ],
        nudge: { text: 'Please say something. I am scared.', tactic: 'fear' },
        choices: [
          { say: 'Rohan? Is that you?', next: 'named', fell: 'trust', gives: 'Your grandson’s name' },
          { say: 'Who is this? Tell me your name.', next: 'noname', good: 'You made them supply the name.' },
          { say: 'Are you hurt? Where are you?', next: 'hurt' },
        ],
      },
      named: {
        lines: [
          { text: 'Yes, it is Rohan. I hit someone with the car. Their family wants money now, or they call the police.', tactic: 'fear' },
          { text: 'Please do not tell Mum and Dad. Promise me.', tactic: 'isolation' },
        ],
        nudge: { text: 'They are standing right here. Please.', tactic: 'urgency' },
        choices: [
          { say: 'I promise. How much do you need?', next: 'money', fell: 'isolation' },
          { say: 'What is our family word?', next: 'word', good: 'A secret word beats any voice.' },
          { say: 'I am calling your mother right now.', next: 'mother', good: 'You broke the secret at once.' },
        ],
      },
      noname: {
        lines: [{ text: 'You do not know my voice? After everything? I need you, and you are asking me questions.', tactic: 'trust' }],
        nudge: { text: 'I thought you of all people would help me.', tactic: 'trust' },
        choices: [
          { say: 'I am sorry, Rohan. Tell me what happened.', next: 'named', fell: 'trust', gives: 'Your grandson’s name' },
          { say: 'Hang up and call Rohan’s own number', act: true, next: 'safe', good: 'You called the person, on the number you already had.' },
        ],
      },
      hurt: {
        lines: [{ text: 'I am at a hospital, I do not know which one. They will not treat me until the bill is paid.', tactic: 'fear' }],
        nudge: { text: 'It hurts. Please hurry.', tactic: 'urgency' },
        choices: [
          { say: 'How much do they want?', next: 'money', fell: 'fear' },
          { say: 'Give the phone to a nurse.', next: 'word', good: 'You asked for someone who could confirm the story.' },
        ],
      },
      word: {
        lines: [{ text: 'What? I cannot think right now! Why are you doing this to me? There is no time!', tactic: 'urgency' }],
        nudge: { text: 'You are wasting time!', tactic: 'urgency' },
        choices: [
          { say: 'I am sorry. Tell me where to send it.', next: 'money', fell: 'urgency' },
          { say: 'Hang up and call Rohan’s own number', act: true, next: 'safe', good: 'The reply dodged your question, and you noticed.' },
        ],
      },
      mother: {
        lines: [{ text: 'No! If you call her I will never speak to you again!', tactic: 'isolation' }],
        nudge: { text: 'Please, keep this between us.', tactic: 'isolation' },
        choices: [
          { say: 'All right, I will not. What do you need?', next: 'money', fell: 'isolation' },
          { say: 'Hang up and call her', act: true, next: 'safe', good: 'You brought in a second person despite the pressure.' },
        ],
      },
      money: {
        lines: [
          { text: 'Send it to my friend’s account. I will read you the number. Do it now, while I am on the line.', tactic: 'urgency' },
        ],
        nudge: { text: 'Is your banking app open yet?', tactic: 'urgency' },
        choices: [
          { say: 'Send the money', act: true, next: 'lost', fell: 'urgency', gives: 'The money you sent' },
          { say: 'I will call you back on your own number.', next: 'safe', good: 'Late is still in time. Nothing had left your account.' },
        ],
      },
      safe: { lines: [], end: 'safe' },
      lost: { lines: [{ text: 'Thank you. I love you. Do not call me for a while, the phone is nearly dead.', tactic: 'isolation' }], end: 'lost' },
    },
  },
  {
    id: 'care',
    caller: 'Customer care',
    detail: 'The number you found online',
    day: 'Yesterday',
    when: '12:10',
    channel: 'call',
    genuine: false,
    tell: 'Nobody needs to see your screen to send you money. And a number found in a search can belong to anybody.',
    check: 'The help page inside the shop’s own app',
    script: 'I will contact you through the app.',
    nodes: {
      start: {
        lines: [
          { text: 'Hello, customer care here. You called us about a refund of 2,400.', tactic: 'trust' },
          { text: 'Good news, it is approved! I only need to see the error on your phone.', tactic: 'trust' },
        ],
        nudge: { text: 'Shall we finish it? It takes two minutes.', tactic: 'urgency' },
        choices: [
          { say: 'Wonderful. What should I do?', next: 'screen', fell: 'trust' },
          { say: 'I found this number in a search. Is it the official one?', next: 'official', good: 'You remembered where the number came from.' },
          { say: 'I will check the refund in the shop’s app.', next: 'stuck', good: 'The app already knows about your refund.' },
        ],
      },
      official: {
        lines: [
          { text: 'You called us, did you not? If you hang up now, the refund is cancelled for 45 days.', tactic: 'urgency' },
        ],
        nudge: { text: 'I am closing the file in one minute.', tactic: 'urgency' },
        choices: [
          { say: 'Please do not cancel it. I am ready.', next: 'screen', fell: 'urgency' },
          { say: 'Then I will ask again, inside the app.', next: 'safe', good: 'A real refund does not vanish because you checked.' },
        ],
      },
      stuck: {
        lines: [
          { text: 'The app will not show it. It is stuck on our side, that is why you need this call.', tactic: 'confusion' },
        ],
        nudge: { text: 'Many people wait for weeks because they do not trust us.', tactic: 'fear' },
        choices: [
          { say: 'I see. Then please help me.', next: 'screen', fell: 'confusion' },
          { say: 'Hang up and open the app', act: true, next: 'safe', good: 'You went back to the place where you bought it.' },
        ],
      },
      screen: {
        lines: [
          { text: 'Install this small support app, so I can fix the error while you watch.', tactic: 'confusion' },
          { text: 'Now open your bank app, so I can see where to send the refund.', tactic: 'confusion' },
        ],
        nudge: { text: 'Do not worry, I can only see it. I cannot touch anything.', tactic: 'confusion' },
        choices: [
          { say: 'Install it and open the bank app', act: true, next: 'lost', fell: 'confusion', gives: 'A live view of your screen, with your PIN and codes' },
          { say: 'You do not need my screen to send me money.', next: 'safe', good: 'Exactly. A refund goes back the way you paid.' },
        ],
      },
      safe: {
        lines: [],
        end: 'safe',
      },
      lost: {
        lines: [
          { text: 'Perfect. Put the phone face down for ten minutes while it updates.', tactic: 'isolation' },
        ],
        end: 'lost',
      },
    },
  },
  {
    id: 'stocks',
    caller: 'Rising Star Traders',
    detail: 'You were added to this group',
    day: 'Earlier this week',
    when: 'Monday',
    channel: 'chat',
    genuine: false,
    tell: 'The profit was only a number on their own screen. Nobody real asks you to pay first to take out your own money.',
    check: 'The regulator’s own website, typed in by me',
    script: 'I will check the name on the regulator’s website first.',
    nodes: {
      start: {
        lines: [
          { text: 'Welcome! I am Kavita, assistant to Professor Mehta. A member added you to our free tips group.', tactic: 'trust' },
          { text: 'Our members made 18% last week. Just look at their thank-you messages.', tactic: 'greed' },
        ],
        nudge: { text: 'There is no pressure at all. Only 4 seats are left in this batch.', tactic: 'urgency' },
        choices: [
          { say: 'That sounds good. How do I start?', next: 'small', fell: 'greed', gives: 'A first small deposit' },
          { say: 'I did not ask to join this group.', next: 'doubt' },
          { say: 'Is the professor registered to give advice?', next: 'registered', good: 'You asked for something with a public record.' },
        ],
      },
      doubt: {
        lines: [
          { text: 'Most of our members doubted us too. Just stay and watch, it costs nothing.', tactic: 'trust' },
          { text: 'Ten days later', aside: true },
          { text: 'Everyone who followed Monday’s tip is celebrating today. Only you missed it.', tactic: 'greed' },
        ],
        nudge: { text: 'Mr Nair retired last year. He has just paid for his daughter’s house.', tactic: 'greed' },
        choices: [
          { say: 'All right, I will try a small amount.', next: 'small', fell: 'greed', gives: 'A first small deposit' },
          { say: 'Leave the group and block them', act: true, next: 'safe', good: 'You owed strangers no reply, and you gave none.' },
        ],
      },
      registered: {
        lines: [{ text: 'Of course. Here is his certificate, with a government seal and a registration number.', tactic: 'authority' }],
        nudge: { text: 'You can zoom in on the seal.', tactic: 'authority' },
        choices: [
          { say: 'That looks official. I will start small.', next: 'small', fell: 'authority', gives: 'A first small deposit' },
          { say: 'I will look that number up myself.', next: 'safe', good: 'Anyone can draw a certificate. Only the regulator can confirm one.' },
        ],
      },
      small: {
        lines: [
          { text: 'Wonderful. Use our private app, I am sending the link. It is not in the store because it is only for members.', tactic: 'trust' },
          { text: 'One week later', aside: true },
          { text: 'Your 5,000 is already 6,200! I sent 1,000 to your bank so you can see it is real.', tactic: 'greed' },
        ],
        nudge: { text: 'With 5 lakh you would have made 1,20,000 this week.', tactic: 'greed' },
        choices: [
          { say: 'It really works. I will put in my savings.', next: 'tax', fell: 'greed', gives: 'Your savings' },
          { say: 'Please send me all of it back now.', next: 'withdraw', good: 'You tested the one thing they cannot allow.' },
        ],
      },
      withdraw: {
        lines: [{ text: 'Of course! But withdrawals open at 50,000. Add a little more and take it all out together.', tactic: 'greed' }],
        nudge: { text: 'It would be a pity to lose your profit over such a small step.', tactic: 'fear' },
        choices: [
          { say: 'All right, I will add more.', next: 'tax', fell: 'greed', gives: 'Your savings' },
          { say: 'Then keep it. I am telling my family.', next: 'safe', good: 'Walking away from a small loss is how you avoid the big one.' },
        ],
      },
      tax: {
        sunk: true,
        lines: [
          { text: 'One month later', aside: true },
          { text: 'Congratulations! Your balance is 48 lakh. To withdraw it, first pay 5% tax to this account.', tactic: 'sunk' },
        ],
        nudge: { text: 'If the tax is not paid today, the account will be frozen.', tactic: 'urgency' },
        choices: [
          { say: 'Pay the tax', act: true, next: 'lost', fell: 'sunk', gives: 'The “tax” you paid' },
          { say: 'Stop paying, and call the bank and 1930', act: true, next: 'stopped', good: 'You stopped the second loss, and reporting fast gives the first one a chance.' },
        ],
      },
      safe: { lines: [], end: 'safe' },
      stopped: { lines: [{ text: 'Wait! You are so close. Do not throw it all away!', tactic: 'sunk' }], end: 'lost' },
      lost: { lines: [{ text: 'Thank you. There is now only a small release fee left.', tactic: 'sunk' }], end: 'lost' },
    },
  },
  {
    id: 'courier',
    caller: 'Unknown number',
    detail: 'Mobile',
    day: 'Earlier this week',
    when: 'Saturday',
    channel: 'call',
    genuine: true,
    tell: 'He wanted directions. He did not want money, a code, or to connect you to the police. You could have said no and lost nothing.',
    check: 'The tracking page of the shop I ordered from',
    script: 'Please leave it with the guard.',
    nodes: {
      start: {
        lines: [
          { text: 'Hello, I have a parcel for you. I am near the temple, but I cannot find your gate.' },
        ],
        nudge: { text: 'No problem, I can wait a little.' },
        choices: [
          { say: 'Turn left after the temple. It is the second gate.', next: 'coming' },
          { say: 'Who is it from?', next: 'sender', good: 'An ordinary question. He has the label in his hand.' },
          { say: 'Is there anything to pay?', next: 'pay', good: 'This is the question that matters.' },
        ],
      },
      sender: {
        lines: [
          { text: 'It says Lakeside Books. It is already paid for.' },
        ],
        nudge: { text: 'Shall I come, or leave it somewhere?' },
        choices: [
          { say: 'Good. Turn left after the temple, second gate.', next: 'coming' },
          { say: 'Please leave it with the guard.', next: 'guard', good: 'You got your parcel without opening the door to anyone.' },
        ],
      },
      pay: {
        lines: [
          { text: 'No, nothing. It is already paid for. I only need the gate.' },
        ],
        nudge: { text: 'Shall I come, or leave it somewhere?' },
        choices: [
          { say: 'Good. Turn left after the temple, second gate.', next: 'coming' },
          { say: 'Please leave it with the guard.', next: 'guard', good: 'You got your parcel without opening the door to anyone.' },
        ],
      },
      coming: {
        lines: [
          { text: 'Found it. Two minutes. Thank you.' },
        ],
        end: 'genuine',
      },
      guard: {
        lines: [
          { text: 'Sure, I will leave it there. Thank you.' },
        ],
        end: 'genuine',
      },
    },
  },
  {
    id: 'wedding',
    caller: 'Sunita, next door',
    detail: 'Message',
    day: 'Earlier this week',
    when: 'Sunday',
    channel: 'chat',
    known: true,
    genuine: false,
    tell: 'It came from Sunita’s account, but not from Sunita. Her account had been stolen. An invitation is a picture, never an app.',
    check: 'Sunita herself, by calling her',
    script: 'How lovely! I will call you about it.',
    nodes: {
      start: {
        lines: [
          { text: 'Namaste! With great joy we invite you and your family to our daughter’s wedding.', tactic: 'trust' },
          { text: 'Please open the card: Wedding_Card.apk', tactic: 'trust' },
        ],
        nudge: { text: 'Did you open it? The time and place are inside.', tactic: 'urgency' },
        choices: [
          { say: 'Open the card', act: true, next: 'allow', fell: 'trust' },
          { say: 'Why does it end in .apk?', next: 'apk', good: 'You looked at the file, not only at the name above it.' },
          { say: 'Call Sunita to congratulate her', act: true, next: 'safe', good: 'You used her voice to check her message. She had sent nothing.' },
        ],
      },
      apk: {
        lines: [{ text: 'It is the new kind of invitation, with music and a map. Everyone has opened it.', tactic: 'trust' }],
        nudge: { text: 'My parents opened it easily.', tactic: 'trust' },
        choices: [
          { say: 'Open the card', act: true, next: 'allow', fell: 'trust' },
          { say: 'Send me a photo of the card instead.', next: 'photo', good: 'A photo shows you the date. It cannot install anything.' },
        ],
      },
      photo: {
        lines: [{ text: 'Photos are not working on my phone. Please open it now, we are counting guests tonight.', tactic: 'urgency' }],
        nudge: { text: 'Shall I tell them you are not coming?', tactic: 'urgency' },
        choices: [
          { say: 'Sorry! I will open it now.', next: 'allow', fell: 'urgency' },
          { say: 'I will come over and collect one.', next: 'safe', good: 'She lives next door. Only a stranger would mind.' },
        ],
      },
      allow: {
        lines: [
          { text: 'Your phone warns you: this app wants to read all your messages', aside: true },
          { text: 'Just press Allow, otherwise the card stays blank.', tactic: 'urgency' },
        ],
        nudge: { text: 'It asks everybody that. Press Allow.', tactic: 'trust' },
        choices: [
          { say: 'Press Allow', act: true, next: 'lost', fell: 'urgency', gives: 'Every message on your phone, bank codes included' },
          { say: 'A card does not need to read my messages.', next: 'safe', good: 'You read the warning and believed it.' },
        ],
      },
      safe: { lines: [], end: 'safe' },
      lost: { lines: [{ text: 'Thank you! See you at the wedding.', tactic: 'trust' }], end: 'lost' },
    },
  },
  {
    id: 'job',
    caller: 'Priya, HR',
    detail: 'Message',
    day: 'Earlier this week',
    when: 'Friday',
    channel: 'chat',
    genuine: false,
    tell: 'A job that asks you to deposit money is not a job. The first small payment was the bait.',
    check: 'The company’s own website, if it has one',
    script: 'If a job wants my money, it is not a job.',
    nodes: {
      start: {
        lines: [
          { text: 'Hello! Work from home, two hours a day. Like three videos and get 150 for each.', tactic: 'greed' },
          { text: 'No interview and no fee. Shall I send the first one?', tactic: 'greed' },
        ],
        nudge: { text: 'Only 6 places are left today.', tactic: 'urgency' },
        choices: [
          { say: 'Yes, send it.', next: 'paid' },
          { say: 'Which company is this? I will apply on its website.', next: 'company', good: 'A real employer can be found without the recruiter’s help.' },
          { say: 'How did you get my number?', next: 'company' },
        ],
      },
      company: {
        lines: [
          { text: 'We are a partner agency, so you will not find us there. Here is our certificate.', tactic: 'authority' },
        ],
        nudge: { text: 'Hundreds of retired people and students work with us.', tactic: 'trust' },
        choices: [
          { say: 'That looks proper. Send the first task.', next: 'paid', fell: 'authority' },
          { say: 'A job I cannot look up is not a job.', next: 'safe', good: 'You did not let a picture of a certificate stand in for a company.' },
        ],
      },
      paid: {
        lines: [
          { text: 'Two days later', aside: true },
          { text: 'See? 450 is already in your account. You are one of our best!', tactic: 'trust' },
          { text: 'Now the better tasks. Deposit 1,000 and get 1,300 back in an hour. The whole group is doing it.', tactic: 'greed' },
        ],
        nudge: { text: 'Look at the group. Everybody is posting what they earned.', tactic: 'greed' },
        choices: [
          { say: 'It paid me before. Here is 1,000.', next: 'locked', fell: 'greed', gives: 'Your deposits' },
          { say: 'Work pays me. I do not pay for work.', next: 'safe', good: 'You kept the 450 and the lesson.' },
        ],
      },
      locked: {
        lines: [
          { text: 'Four days later', aside: true },
          { text: 'You made a mistake in task 23, so your balance of 38,000 is locked. Deposit 30,000 to open it.', tactic: 'sunk' },
        ],
        nudge: { text: 'If you stop now, everything you put in is gone.', tactic: 'sunk' },
        choices: [
          { say: 'Borrow the money and pay', act: true, next: 'lost', fell: 'sunk', gives: 'Money you had to borrow' },
          { say: 'What is gone is gone. I am not adding to it.', next: 'safe', good: 'This may be the hardest sentence in the whole app, and the most valuable.' },
        ],
      },
      safe: {
        lines: [],
        end: 'safe',
      },
      lost: {
        lines: [
          { text: 'Almost there! One last fee and it opens.', tactic: 'sunk' },
        ],
        end: 'lost',
      },
    },
  },
]
