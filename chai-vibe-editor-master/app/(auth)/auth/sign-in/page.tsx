import SignInFormClient from '@/modules/auth/components/sign-in-form-client'
import Image from 'next/image'
import React from 'react'

const Page = () => {
  return (
    <>
    <Image
      src={"/login.svg"}
      alt="Login-Image"
      width={180}
      height={321}
      className="mb-6 h-52 sm:h-64 w-auto object-contain"
      priority
    />
    <SignInFormClient/>
    </>
  )
}

export default Page