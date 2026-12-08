const dbfunc = require('../util/db_function');
const { server, db } = require("../config");

exports.getAddModel = async (req, res, next) => {
	try {
		const attrRequest = dbfunc.getData(`http://${db.url}:${server.port}/api/grls/add/attr?attr_abbrev=ALL`);
		const flagRequest = dbfunc.getData(`http://${db.url}:${server.port}/api/grls/add/flags?type=MOD`);
		const [attrResults, flagResults] = await Promise.all([attrRequest, flagRequest]);

		// Build render object dynamically
		const renderData = {};

		for (const [abbrev, attributes] of Object.entries(attrResults)) {
			renderData[`${abbrev.toLowerCase()}_list`] = attributes;
		}

		renderData.flag_list = flagResults;

		// Static page info
		renderData.pageTitle = "Add Model";
		renderData.path = "/add-model";

		res.render("main-page/model-add", renderData);

	} catch (err) {
		console.log(err);
		next(err);
	}
};

exports.postAddModel = (req, res, next) => {
	try {
		if (!req.body || typeof req.body !== 'object') {
			return res.status(400).json({ error: 'Invalid request body' });
		}
		dbfunc.postData(`http://${db.url}:${server.port}/api/grls/model/create`, req.body)
			.then(() => {
				res.redirect("/model");
			})
			.catch(err => {
				console.error(err);
				res.status(500).json({ error: "Failed to create model" });
			});

	} catch (err) {
		console.error(err);
		res.status(500).json({ error: "Unexpected server error" });
	}
};
