const User = require("../models/Users");
const Bien = require("../models/Bien");

exports.createBien = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    const newBien = new Bien(req.body);
    newBien.uid = user;
    const savedBien = await newBien.save();
    res.status(200).json(savedBien);
  } catch (error) {
    next(error);
  }
};

exports.getBien = async (req, res, next) => {
  const bid = req.params.id;

  try {
    const bien = await Bien.findOne({ _id: bid });
    res.status(200).json(bien);
  } catch (error) {
    next(error);
  }
};

exports.getAllBien = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.user.id });

    const savedbien = await Bien.find({ uid: user });
    console.log(savedbien);
    res.status(200).json(savedbien);
  } catch (error) {
    next(error);
  }
};

exports.updateBien = async (req, res, next) => {
  try {
    const bien = await Bien.findOne({ _id: req.body._id });

    const nbrsdb = req.body.nbrsdb;

    if (req.body.title) {
      bien.title = req.body.title;
    }

    if (req.body.surface) {
      bien.surface = req.body.surface;
    }

    if (req.body.status) {
      bien.status = req.body.status;
    }

    if (req.body.nbrsdb) {
      bien.nbrsdb = req.body.nbrsdb;
    }

    if (req.body.value) {
      bien.value = req.body.value;
    }

    if ((bien.typeBien = req.body.type)) {
      bien.typeBien = req.body.type;
    }

    const updatedbien = await bien.save();
    console.log(updatedbien);
    res.status(200).json(updatedbien);

    // if(req.body.name){

    //     bien.name = preq.body.name;
    // }

    // if(req.body.surafce){

    //     bien.surafce = parseInt(req.body.surafce);
    // }

    // if(req.body.title){

    //     bien.status = req.body.title;

    //     if (bien.status = "Rafraichissement" ){
    //         if (bien.surface <= 20 ){
    //               bien.value = bien.surface * 500;
    //         }

    //          else if ( bien.surface > 20 && bien.surface <= 35  ){
    //             bien.value = bien.surface * 350;
    //         }

    //         else if(  bien.surface  > 35 && bien.surface <= 55 ){
    //             bien.value = bien.surface * 280;
    //         }

    //         else if ( bien.surface > 55 &&  bien.surface <= 70  ){
    //             bien.value = bien.surface * 260;
    //         }

    //         else if ( bien.surface > 70 && bien.surface <= 90  ){
    //             bien.value = bien.surface * 230;
    //         }

    //         else {
    //             bien.value = bien.surface * 210;
    //         }
    //     }

    // }
  } catch (error) {
    next(error);
  }
};
