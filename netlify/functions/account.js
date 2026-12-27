import express from 'express'
import serverless from 'serverless-http'
import { accountConfig, createAccountRouter } from '../../server/accountRouter.js'

const app = express()
app.disable('x-powered-by')

app.use(
  ['/api/account', '/.netlify/functions/account'],
  createAccountRouter(accountConfig(process.env), { secure: true }),
)

export const handler = serverless(app)
