import React from 'react'
import { useState } from 'react'
import { contactData } from '@/pages/api/database'

const Contact = () => {
const [name,setName] = useState("")
const [email,setEmail] = useState("")
const [mobNo,setMobNo] = useState("")
const [message,setMessage] = useState("")
const [sending,setSending] = useState(false)

const handleForm = async (event)=>{
event.preventDefault()
if(sending) return

setSending(true)
const saved = await contactData({
  name:name.trim(),
  email:email.trim(),
  mobNo:mobNo,
  message:message
})
setSending(false)

if(saved){
  setEmail("")
  setMobNo("")
  setMessage("")
  setName("")
}
}

// Keep the limits below in step with firestore.rules.
  return (
<>
<div className="contact-form">
<div className="form-title">
<h3>Contact Us</h3>
</div>
<div className="contact-inputs">
    <form className='form-inputs' onSubmit={handleForm} >
    <label htmlFor="contact-name">Name</label>
    <input id="contact-name" type="text" placeholder='Name' required maxLength={100} onChange={(event)=> setName(event.target.value)} value={name}  />

    <label htmlFor="contact-email">Email</label>
    <input id="contact-email" type="email" placeholder='Email' required maxLength={254} onChange={(event)=> setEmail(event.target.value)} value={email} />

    <label htmlFor="contact-mobile">Mobile Number</label>
    <input id="contact-mobile" type="tel" placeholder='Mobile No' required pattern="[0-9]{10}" title="10 digit mobile number" onChange={(event)=> setMobNo(event.target.value)} value={mobNo}/>

<label htmlFor="message">Message</label>
<textarea name="message" placeholder='Message' id="message" cols="30" rows="10" maxLength={2000} onChange={(event)=> setMessage(event.target.value)} value={message}></textarea>

    <button type="submit" disabled={sending} className='submit-btn'>{sending ? "Submitting..." : "Submit"}</button>
    </form>
</div>

</div>
</>
  )
}

export default Contact
