const http = require("http")
const { v4 } = require("uuid")
const bcrypt = require("bcryptjs");

const { read_file, write_file } = require("./api/file-system")

const option = {
    "content-type": "application/json", "Access-Control-Allow-Origin": "*"
};
const app = http.createServer((req, res) => {
    //register
    if (req.url === "/register" && req.method === "POST")
        req.on("data", async (chunk) => {
            const { username, email, password } = JSON.parse(chunk);
            if (!username || !email || !password) {
                res.writeHead(400, option);
                return res.end(
                    JSON.stringify({
                        message: "username , email, password are requiredd",
                    }),
                )
            }
            const employees = read_file("employees.json");
            const existsEmployee = employees.find(user => user.email === email);
            if (existsEmployee) {
                res.writeHead(409, option);
                return res.end(JSON.stringify({ message: "Employee already exists" }));
            }


            const users = read_file("auth.json");
            if (users.find(item => item.email === email)) {
                res.writeHead(400, option)
                return res.end(JSON.stringify({
                    message: "User already exists!"
                }))
            }
            if (users.find(item => item.username === username)) {
                res.writeHead(400, option)
                return res.end(JSON.stringify({
                    message: "Username already exists!"
                }))
            }
            const foundedEmail = users.find(item => item.email === email);
            if (foundedEmail) {
                res.writeHead(400, option);
                return res.end(JSON.stringify({
                    message: "User already exists!"
                }));
            }


            const foundedUsername = users.find(item => item.username === username);
            if (foundedUsername) {
                res.writeHead(400, option);
                return res.end(JSON.stringify({
                    message: "Username already exists!"
                }));
            }

            const hash = await bcrypt.hash(password, 8)
            // console.log(await bcrypt.compare(password,hash));


            employees.push({
                id: v4(),
                username,
                email,
                password: hash,
                role: "pharmacist",
                status: "active"
            });
            write_file("employees.json", employees);

            users.push({
                id: v4(),
                username,
                email,
                password: hash,
            });
            write_file("auth.json", users)

            res.writeHead(201, option);
            res.end(
                JSON.stringify({
                    message: " Employee registered",
                }),
            )
        });
    //////login
    if (req.url === "/login" && req.method === "POST")
        req.on("data", async (chunk) => {
            const { email, password } = JSON.parse(chunk);

            if (!email || !password) {
                res.writeHead(400, option);
                return res.end(
                    JSON.stringify({
                        message: "Email, password are requiredd",
                    }),
                )
            }
            const users = read_file("auth.json");
            const foundedUser = users.find((item) => item.email === email)
            if (!foundedUser) {
                res.writeHead(401, option)
                return res.end(JSON.stringify({
                    message: "user not found"
                }))
            }

            // if(user.status !== "active"){
            //     res.writeHead(401, option);
            //     return res.end(JSON.stringify({
            //         message:"User is inactive"
            //     }));
            // }


            const decode = await bcrypt.compare(password, foundedUser.password)
            if (decode) {
                res.writeHead(200, option)
                return res.end(JSON.stringify({
                    message: "succsess",
                    token: btoa(Date.now() + foundedUser.email)

                }))
            } else {
                res.writeHead(401, option)
                return res.end(JSON.stringify({
                    message: "wrong password "
                }))
            }






            ////// Dorilar ro'yxati
        });

    if (req.url === "/drugs" && req.method === "POST") {
        req.on("data", chunk => {
            const { name, category, price, quantity } = JSON.parse(chunk);

            if (!name || !category || !price || !quantity) {
                res.writeHead(400, option);
                return res.end(JSON.stringify({ message: "All fields are required" }));
            }

            const drugs = read_file("drugs.json");
            const exists = drugs.find(d => d.name.toLowerCase() === name.toLowerCase());
            if (exists) {
                res.writeHead(400, option);
                return res.end(JSON.stringify({ message: "Drug already exists" }));
            }

            drugs.push({
                id: v4(),
                name,
                category,
                price,
                quantity
            });

            write_file("drugs.json", drugs);

            res.writeHead(201, option);
            res.end(JSON.stringify({ message: "Drug added successfully" }));
        });
    }

    //read
    else if (req.url === "/drugs" && req.method === "GET") {
        const drugs = read_file("drugs.json");
        res.writeHead(200, option);
        res.end(JSON.stringify(drugs));
    }

    // update
    else if (req.url.startsWith("/drugs/") && req.method === "PUT") {
        const id = req.url.split("/")[2];
        req.on("data", chunk => {
            const { name, category, price, quantity } = JSON.parse(chunk);
            const drugs = read_file("drugs.json");
            const drug = drugs.find(d => d.id === id);
            if (!drug) {
                res.writeHead(400, option);
                return res.end(JSON.stringify({ message: "Drug not found" }));
            }

            if (name) drug.name = name;
            if (category) drug.category = category;
            if (price) drug.price = price;
            if (quantity) drug.quantity = quantity;

            write_file("drugs.json", drugs);

            res.writeHead(200, option);
            res.end(JSON.stringify({ message: "Drug updated successfully" }));
        });
    }

    // delete
    else if (req.url.startsWith("/drugs/") && req.method === "DELETE") {
        const id = req.url.split("/")[2];
        const drugs = read_file("drugs.json");
        const index = drugs.findIndex(d => d.id === id);
        if (index === -1) {
            res.writeHead(400, option);
            return res.end(JSON.stringify({ message: "Drug not found" }));
        }

        drugs.splice(index, 1);
        write_file("drugs.json", drugs);

        res.writeHead(200, option);
        res.end(JSON.stringify({ message: "Drug deleted successfully" }));
    }


    else {
        res.writeHead(404, option);
        res.end(JSON.stringify({ message: "Not found" }));
    }

});



app.listen(3000, () => {
    console.log("server is running ");

});