const axios = require("axios");
const fs = require("fs");

(async () => {

    const cookies = JSON.parse(
        fs.readFileSync("cookies.json", "utf8")
    );

    // Convert cookies array -> Cookie header
    const cookieHeader = cookies
        .map(cookie => `${cookie.name}=${cookie.value}`)
        .join("; ");

    try {

        const response = await axios.post(
            "https://blinkit.com/v1/layout/search",
            {},
            {
                params: {
                    q: "oil",
                    actual_query: "oil",
                    search_method: "basic",
                    search_type: "type_to_search",
                    offset: 0,
                    limit: 20
                },

                headers: {

                    Cookie: cookieHeader,

                    "accept": "*/*",

                    "content-type": "application/json",

                    "origin": "https://blinkit.com",

                    "referer":
                        "https://blinkit.com/",

                    "user-agent":
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36"

                }

            }
        );

        console.log("STATUS :", response.status);

        console.log(response.data);

    } catch (err) {

        if (err.response) {

            console.log("\nSTATUS :", err.response.status);

            console.log("\nDATA:\n");

            console.log(err.response.data);

        } else {

            console.log(err.message);

        }

    }

})();