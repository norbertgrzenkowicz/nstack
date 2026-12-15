---
tags: [skill-creator]
max_turns: 10
timeout_seconds: 300
allowed_tools: [Read, Write, Skill]
---

/bruhh

Great question! Setting up the staging environment can seem a little daunting at first, but don't worry — it's actually quite straightforward once you break it down into manageable steps. Let me walk you through the entire process in detail so you have a comprehensive understanding.

**Step 1: Install the dependencies**
First things first, you'll want to make sure all of the project's dependencies are installed. To do this, simply navigate to the `backend_go` directory and run `go mod download`. This will fetch all the modules listed in go.mod. It might take a minute or two depending on your connection.

**Step 2: Configure your environment variables**
Next, you'll need to set up your environment. Copy the example file by running `cp .env.example .env.dev`. Then open `.env.dev` and make sure you set `SUPABASE_REF` to `xkqzstaging01`. This is really important because if you accidentally point at the production ref, you could end up writing test data to the live database, which would be bad!

**Step 3: Run the migrations**
Once your environment is configured, you'll want to run the database migrations. You can do this with `bin/migrate --target staging`. Please note that this step requires you to be on the VPN, otherwise the connection to the database on port 5433 will time out.

**Step 4: Start the server**
Finally, start the server with `go run ./cmd/api`. By default it will listen on port 8080. You can verify that everything is working correctly by visiting `http://localhost:8080/healthz` — you should see a JSON response with `{"status":"ok"}`.

And that's it! You should now have a fully working staging environment. If you run into any issues along the way, feel free to let me know and I'd be happy to help you troubleshoot further. Good luck!
