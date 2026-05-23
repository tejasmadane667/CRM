import {
	FaFont, FaAlignLeft, FaEnvelope, FaPhone, FaListUl, FaListOl,
	FaCalendarAlt, FaCalendarCheck, FaHashtag, FaPercent, FaCheckSquare,
	FaLink, FaSearch, FaCalculator, FaUser, FaFileUpload, FaImage,
	FaBoxOpen, FaMapMarkerAlt, FaPuzzlePiece, FaLayerGroup
} from "react-icons/fa";
import { MdAttachMoney, MdNumbers } from "react-icons/md";

export const getFieldIcon = (type) => {
	switch (type) {
		case "singleLine": return <FaFont />;
		case "multiLine": return <FaAlignLeft />;
		case "email": return <FaEnvelope />;
		case "phone": return <FaPhone />;
		case "pickList": return <FaListUl />;
		case "multiSelect": return <FaListOl />;
		case "date": return <FaCalendarAlt />;
		case "dateTime": return <FaCalendarCheck />;
		case "number": return <FaHashtag />;
		case "autoNumber": return <MdNumbers />;
		case "currency": return <MdAttachMoney />;
		case "decimal": return <FaCalculator />;
		case "percent": return <FaPercent />;
		case "longInteger": return <FaHashtag />;
		case "checkbox": return <FaCheckSquare />;
		case "url": return <FaLink />;
		case "lookup": return <FaSearch />;
		case "formula": return <FaCalculator />;
		case "user": return <FaUser />;
		case "fileUpload": return <FaFileUpload />;
		case "imageUpload": return <FaImage />;
		case "rollupSummary": return <FaBoxOpen />;
		case "address": return <FaMapMarkerAlt />;
		case "multiSelectLookup": return <FaPuzzlePiece />;
		case "subform": return <FaLayerGroup />;
		case "section": return <FaLayerGroup />;
		default: return <FaFont />;
	}
};
